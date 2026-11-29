import type { OxfmtConfig } from 'oxfmt'
import type { OxlintConfig } from 'oxlint'
import { createOxlintConfig } from './create-oxlint-config.ts'
import { fmt } from './fmt.ts'

export interface VitePlusPresetOptions {
  extends?: OxlintConfig[]
  lint?: OxlintConfig
  fmt?: OxfmtConfig
  staged?: boolean
}

export interface VitePlusPresetResult {
  lint: OxlintConfig
  fmt: OxfmtConfig
  staged?: Record<string, string>
}

// Builds ready-to-spread `lint`, `fmt`, and optional `staged` blocks for `vite.config.ts`.
// Hoists `env`, `ignorePatterns`, and `settings` onto root `lint` so Oxlint applies them.
export function createVitePlusConfig(options: VitePlusPresetOptions = {}): VitePlusPresetResult {
  const lintConfig = createOxlintConfig({
    ...options.lint,
    extends: [...(options.extends ?? []), ...(options.lint?.extends ?? [])],
  })

  const fmtConfig: OxfmtConfig = {
    ...fmt,
    ...options.fmt,
    ignorePatterns: [
      ...new Set([...(fmt.ignorePatterns ?? []), ...(options.fmt?.ignorePatterns ?? [])]),
    ],
  }

  if (options.staged) {
    return {
      lint: lintConfig,
      fmt: fmtConfig,
      staged: { '*': 'vp check --fix' },
    }
  }

  return {
    lint: lintConfig,
    fmt: fmtConfig,
  }
}
