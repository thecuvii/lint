import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export type PresetLayer = 'react' | 'solid' | 'next' | 'imports' | 'vitest' | 'playwright'

export interface DetectedProject {
  mode: 'vite-plus' | 'standalone'
  layers: PresetLayer[]
  hasTypeAware: boolean
}

const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies'] as const

// Reads package.json and tsconfig.json to pick matching @thecuvii/lint layers automatically.
export function detectProject(cwd: string): DetectedProject {
  const pkgPath = join(cwd, 'package.json')
  const deps = new Set<string>()

  if (existsSync(pkgPath)) {
    const parsed: unknown = JSON.parse(readFileSync(pkgPath, 'utf8'))
    const blocks =
      parsed && typeof parsed === 'object'
        ? DEPENDENCY_FIELDS.map((field) => (field in parsed ? Reflect.get(parsed, field) : null))
        : []
    for (const block of blocks) {
      if (!block || typeof block !== 'object') continue
      for (const name of Object.keys(block)) {
        deps.add(name)
      }
    }
  }

  const mode = deps.has('vite-plus') ? 'vite-plus' : 'standalone'
  const layers: PresetLayer[] = []

  if (deps.has('react') || deps.has('next')) layers.push('react')
  if (deps.has('next')) layers.push('next')
  if (deps.has('solid-js')) layers.push('solid')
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
  }
}
