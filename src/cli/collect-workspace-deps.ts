import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parsePnpmWorkspace, type PnpmWorkspaceData } from './parse-pnpm-workspace.ts'

const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies'] as const

// Collects dependency versions from the root package.json plus monorepo workspace packages,
// resolving pnpm `catalog:` specifiers against pnpm-workspace.yaml when present.
export function collectWorkspaceDeps(cwd: string): Map<string, string> {
  const deps = new Map<string, string>()

  const workspaceYamlPath = join(cwd, 'pnpm-workspace.yaml')
  const pnpmWorkspace: PnpmWorkspaceData = existsSync(workspaceYamlPath)
    ? parsePnpmWorkspace(readFileSync(workspaceYamlPath, 'utf8'))
    : { packages: [], defaultCatalog: new Map(), namedCatalogs: new Map() }

  const resolveVersion = (name: string, rawVersion: string): string => {
    if (rawVersion === 'catalog:' || rawVersion === 'catalog:default') {
      return pnpmWorkspace.defaultCatalog.get(name) ?? rawVersion
    }
    if (rawVersion.startsWith('catalog:')) {
      const catalogName = rawVersion.slice('catalog:'.length)
      return pnpmWorkspace.namedCatalogs.get(catalogName)?.get(name) ?? rawVersion
    }
    return rawVersion
  }

  const readPackageDeps = (pkgPath: string): unknown => {
    if (!existsSync(pkgPath)) return null
    let parsed: unknown
    try {
      parsed = JSON.parse(readFileSync(pkgPath, 'utf8'))
    } catch {
      return null
    }
    if (!parsed || typeof parsed !== 'object') return null

    for (const field of DEPENDENCY_FIELDS) {
      if (!(field in parsed)) continue
      const block = Reflect.get(parsed, field)
      if (!block || typeof block !== 'object') continue
      for (const [name, version] of Object.entries(block)) {
        if (typeof version !== 'string') continue
        const resolved = resolveVersion(name, version)
        const existing = deps.get(name)
        if (!existing || existing.startsWith('catalog:')) {
          deps.set(name, resolved)
        }
      }
    }
    return parsed
  }

  const extractWorkspaceEntries = (pkg: unknown): string[] => {
    if (!pkg || typeof pkg !== 'object' || !('workspaces' in pkg)) return []
    const workspaces = Reflect.get(pkg, 'workspaces')
    if (Array.isArray(workspaces)) {
      return workspaces.filter((entry): entry is string => typeof entry === 'string')
    }
    if (workspaces && typeof workspaces === 'object' && 'packages' in workspaces) {
      const nested = Reflect.get(workspaces, 'packages')
      if (Array.isArray(nested)) {
        return nested.filter((entry): entry is string => typeof entry === 'string')
      }
    }
    return []
  }

  const rootPkg = readPackageDeps(join(cwd, 'package.json'))
  const workspacePatterns: string[] = [
    ...pnpmWorkspace.packages,
    ...extractWorkspaceEntries(rootPkg),
  ]

  const includePatterns: string[] = []
  const excludePatterns: string[] = ['**/node_modules/**']
  for (const rawPattern of workspacePatterns) {
    const trimmed = rawPattern.trim()
    if (!trimmed) continue
    if (trimmed.startsWith('!')) {
      const clean = trimmed.slice(1).replace(/\/+$/, '')
      if (clean) excludePatterns.push(`${clean}/package.json`, `${clean}/**/package.json`)
    } else {
      const clean = trimmed.replace(/\/+$/, '')
      if (clean) includePatterns.push(`${clean}/package.json`)
    }
  }

  if (includePatterns.length > 0) {
    const matched = globSync(includePatterns, {
      cwd,
      exclude: excludePatterns,
    }).toSorted()
    for (const relPath of matched) {
      readPackageDeps(join(cwd, relPath))
    }
  }

  return deps
}
