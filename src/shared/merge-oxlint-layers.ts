import type { OxlintConfig, OxlintEnv } from 'oxlint'

export interface MergedRootFields {
  env: OxlintEnv
  ignorePatterns: string[]
  settings: NonNullable<OxlintConfig['settings']>
}

// Hoists root-only Oxlint fields (`env`, `ignorePatterns`, `settings`) from extended preset layers.
// Oxlint ignores these fields when they only appear inside `extends` entries.
export function mergeOxlintLayers(layers: readonly OxlintConfig[]): MergedRootFields {
  const env: OxlintEnv = {}
  const ignoreSet = new Set<string>()
  const settings: Record<string, unknown> = {}

  const mergeRecords = (
    target: Record<string, unknown>,
    source: Record<string, unknown>,
  ): Record<string, unknown> => {
    const out: Record<string, unknown> = { ...target }
    for (const [key, value] of Object.entries(source)) {
      const prev = out[key]
      if (
        prev &&
        typeof prev === 'object' &&
        !Array.isArray(prev) &&
        value &&
        typeof value === 'object' &&
        !Array.isArray(value)
      ) {
        out[key] = mergeRecords(
          Object.fromEntries(Object.entries(prev)),
          Object.fromEntries(Object.entries(value)),
        )
      } else {
        out[key] = value
      }
    }
    return out
  }

  for (const layer of layers) {
    if (layer.env) {
      Object.assign(env, layer.env)
    }

    for (const pattern of layer.ignorePatterns ?? []) {
      ignoreSet.add(pattern)
    }

    if (layer.settings) {
      Object.assign(
        settings,
        mergeRecords(settings, Object.fromEntries(Object.entries(layer.settings))),
      )
    }
  }

  return {
    env,
    ignorePatterns: [...ignoreSet],
    settings,
  }
}
