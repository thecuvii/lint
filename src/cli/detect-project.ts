import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export type PresetLayer = 'react' | 'solid' | 'next' | 'imports' | 'vitest' | 'playwright'

export interface DetectedProject {
  mode: 'vite-plus' | 'standalone'
  layers: PresetLayer[]
  hasTypeAware: boolean
  warnings: string[]
}

const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies'] as const

// Reads package.json and tsconfig.json to pick matching @thecuvii/lint layers safely.
export function detectProject(cwd: string): DetectedProject {
  const pkgPath = join(cwd, 'package.json')
  const deps = new Map<string, string>()

  if (existsSync(pkgPath)) {
    const parsed: unknown = JSON.parse(readFileSync(pkgPath, 'utf8'))
    const blocks =
      parsed && typeof parsed === 'object'
        ? DEPENDENCY_FIELDS.map((field) => (field in parsed ? Reflect.get(parsed, field) : null))
        : []
    for (const block of blocks) {
      if (!block || typeof block !== 'object') continue
      for (const [name, version] of Object.entries(block)) {
        if (typeof version === 'string') deps.set(name, version)
      }
    }
  }

  const mode = deps.has('vite-plus') ? 'vite-plus' : 'standalone'
  const layers: PresetLayer[] = []
  const warnings: string[] = []

  const hasReact = deps.has('react') || deps.has('next')
  const solidVersion = deps.get('solid-js')
  const hasSolidV2 = Boolean(solidVersion && /(?:^|[~^>=<\s])2\./.test(solidVersion))

  if (hasReact && solidVersion) {
    warnings.push(
      'Detected both react and solid-js in package.json. Skipping automatic framework layer stacking because solid bans react imports; configure per-package overrides manually.',
    )
  } else {
    if (hasReact) layers.push('react')
    if (deps.has('next')) layers.push('next')
    if (hasSolidV2) {
      layers.push('solid')
    } else if (solidVersion) {
      warnings.push(
        `Detected solid-js (${solidVersion}), which does not look like Solid 2.x. Skipping @thecuvii/lint/solid because it enables Solid 2.0 rules.`,
      )
    }
  }

  if (deps.has('vitest') || deps.has('vite-plus')) layers.push('vitest')
  if (deps.has('@playwright/test') || deps.has('playwright')) layers.push('playwright')

  const tsconfigPath = join(cwd, 'tsconfig.json')
  if (existsSync(tsconfigPath) && readFileSync(tsconfigPath, 'utf8').includes('"~/*"')) {
    layers.push('imports')
  }

  return {
    mode,
    layers,
    hasTypeAware: deps.has('oxlint-tsgolint'),
    warnings,
  }
}
