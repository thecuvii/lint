export interface PnpmWorkspaceData {
  packages: string[]
  defaultCatalog: Map<string, string>
  namedCatalogs: Map<string, Map<string, string>>
}

// Lightweight parser for top-level `packages`, `catalog`, and `catalogs` sections in
// `pnpm-workspace.yaml` without adding a runtime YAML dependency.
export function parsePnpmWorkspace(source: string): PnpmWorkspaceData {
  const packages: string[] = []
  const defaultCatalog = new Map<string, string>()
  const namedCatalogs = new Map<string, Map<string, string>>()

  const unquote = (raw: string): string => {
    const trimmed = raw.trim()
    if (
      (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"'))
    ) {
      return trimmed.slice(1, -1)
    }
    const commentIndex = trimmed.indexOf(' #')
    return (commentIndex === -1 ? trimmed : trimmed.slice(0, commentIndex)).trim()
  }

  const parseKeyValue = (trimmed: string): [string, string] | null => {
    let splitAt = -1
    const firstChar = trimmed[0]
    if (firstChar === "'" || firstChar === '"') {
      const endQuote = trimmed.indexOf(firstChar, 1)
      if (endQuote !== -1 && trimmed[endQuote + 1] === ':') {
        splitAt = endQuote + 1
      }
    } else {
      splitAt = trimmed.indexOf(':')
    }
    if (splitAt === -1) return null
    const key = unquote(trimmed.slice(0, splitAt))
    const value = unquote(trimmed.slice(splitAt + 1))
    return key ? [key, value] : null
  }

  let section: 'packages' | 'catalog' | 'catalogs' | null = null
  let activeCatalog: Map<string, string> | null = null

  for (const rawLine of source.split(/\r?\n/)) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const indent = rawLine.length - rawLine.trimStart().length
    if (indent === 0) {
      activeCatalog = null
      if (trimmed === 'packages:') section = 'packages'
      else if (trimmed === 'catalog:') section = 'catalog'
      else if (trimmed === 'catalogs:') section = 'catalogs'
      else section = null
      continue
    }

    if (section === 'packages' && trimmed.startsWith('-')) {
      const item = unquote(trimmed.slice(1))
      if (item) packages.push(item)
      continue
    }

    if (section === 'catalog') {
      const pair = parseKeyValue(trimmed)
      if (pair && pair[1]) defaultCatalog.set(pair[0], pair[1])
      continue
    }

    if (section === 'catalogs') {
      const pair = parseKeyValue(trimmed)
      if (!pair) continue
      if (!pair[1]) {
        activeCatalog = new Map<string, string>()
        namedCatalogs.set(pair[0], activeCatalog)
      } else if (activeCatalog) {
        activeCatalog.set(pair[0], pair[1])
      }
    }
  }

  return { packages, defaultCatalog, namedCatalogs }
}
