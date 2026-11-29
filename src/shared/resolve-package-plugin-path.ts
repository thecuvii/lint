import { createRequire } from 'node:module'

const requireFromHere = createRequire(import.meta.url)

// Resolves an external ESLint plugin from this package's dependency tree so consumers need no extra install.
export function resolvePackagePluginPath(specifier: string): string {
  return requireFromHere.resolve(specifier)
}
