import type { OxfmtConfig } from 'oxfmt'
import type { OxlintConfig } from 'oxlint'
import { core } from './core.ts'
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
// Propagates `env` on the root lint config because oxlint reads `env` from the root config only.
export function createVitePlusConfig(options: VitePlusPresetOptions = {}): VitePlusPresetResult {
  const extraExtends = options.extends ?? []
  const lintConfig: OxlintConfig = {
    ...options.lint,
    env: {
      ...core.env,
      ...options.lint?.env,
    },
    extends: [core, ...extraExtends, ...(options.lint?.extends ?? [])],
  }

  const fmtConfig: OxfmtConfig = {
    ...fmt,
    ...options.fmt,
    ignorePatterns: [...(fmt.ignorePatterns ?? []), ...(options.fmt?.ignorePatterns ?? [])],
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
