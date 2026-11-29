import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Resolves the bundled cuvii JS plugin next to dist/*, or falls back to repo dist/src in local development.
export function resolveCuviiPluginPath(): string {
  const candidates = [
    fileURLToPath(new URL('./plugin.mjs', import.meta.url)),
    fileURLToPath(new URL('../../dist/plugin.mjs', import.meta.url)),
    fileURLToPath(new URL('../plugin/index.ts', import.meta.url)),
  ]
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate
  }
  return candidates[0] ?? ''
}
