import type { OxlintConfig } from 'oxlint'
import { core } from './core.ts'
import { mergeOxlintLayers } from './shared/merge-oxlint-layers.ts'

// Builds a standalone Oxlint config extending `core` + optional layers while hoisting root-only
// `env`, `ignorePatterns`, and `settings` onto the root config so Oxlint honors them.
export function createOxlintConfig(config: OxlintConfig = {}): OxlintConfig {
  const extended = [core, ...(config.extends ?? [])]
  const merged = mergeOxlintLayers([...extended, config])

  return {
    ...config,
    env: merged.env,
    ignorePatterns: merged.ignorePatterns,
    settings: merged.settings,
    extends: extended,
  }
}
