import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { collectWorkspaceDeps } from './collect-workspace-deps.ts'

export type PresetLayer = 'react' | 'solid' | 'next' | 'imports' | 'vitest' | 'playwright'

export interface DetectedProject {
  mode: 'vite-plus' | 'standalone'
  layers: PresetLayer[]
  hasTypeAware: boolean
  warnings: string[]
}

// Reads root and workspace package.json files (plus pnpm catalogs) and tsconfig.json to pick
// matching @cuvii/lint layers safely.
export function detectProject(cwd: string): DetectedProject {
  const deps = collectWorkspaceDeps(cwd)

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
        `Detected solid-js (${solidVersion}), which does not look like Solid 2.x. Skipping @cuvii/lint/solid because it enables Solid 2.0 rules.`,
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
