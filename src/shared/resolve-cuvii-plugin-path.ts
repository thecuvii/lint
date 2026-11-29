import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Resolves the bundled cuvii JS plugin next to dist/*, falling back to src/plugin/index.ts in dev.
export function resolveCuviiPluginPath(): string {
  const built = fileURLToPath(new URL('./plugin.mjs', import.meta.url))
  if (existsSync(built)) return built
  return fileURLToPath(new URL('../plugin/index.ts', import.meta.url))
}
