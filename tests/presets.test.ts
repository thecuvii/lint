import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vite-plus/test'

const REPO_ROOT = resolve(import.meta.dirname, '..')
const OXLINT_BIN = join(REPO_ROOT, 'node_modules/.bin/oxlint')
const DIST_DIR = join(REPO_ROOT, 'dist')

const tempDirs: string[] = []

interface LintDiagnostic {
  code?: string
  message: string
  severity: string
}

function lintWithLayers(layers: string[], files: Record<string, string>): LintDiagnostic[] {
  const dir = mkdtempSync(join(tmpdir(), 'cuvii-lint-preset-'))
  tempDirs.push(dir)

  for (const [relPath, content] of Object.entries(files)) {
    const abs = join(dir, relPath)
    mkdirSync(resolve(abs, '..'), { recursive: true })
    writeFileSync(abs, content, 'utf8')
  }

  const imports = layers.map(
    (layer, index) => `import layer${index} from ${JSON.stringify(join(DIST_DIR, `${layer}.mjs`))}`,
  )
  const extendList = layers.map((_, index) => `layer${index}`).join(', ')

  writeFileSync(
    join(dir, 'oxlint.config.ts'),
    `${imports.join('\n')}\nexport default { env: layer0.env, extends: [${extendList}] }\n`,
    'utf8',
  )

  let stdout = ''
  let stderr = ''
  try {
    stdout = execFileSync(OXLINT_BIN, ['--config', 'oxlint.config.ts', '--format', 'json', '.'], {
      cwd: dir,
      encoding: 'utf8',
      env: { PATH: process.env.PATH, HOME: process.env.HOME },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'stdout' in error &&
      typeof error.stdout === 'string'
    ) {
      stdout = error.stdout
      if ('stderr' in error && typeof error.stderr === 'string') {
        stderr = error.stderr
      }
    } else {
      throw error
    }
  }

  let parsed: { diagnostics?: LintDiagnostic[] }
  try {
    parsed = JSON.parse(stdout) as { diagnostics?: LintDiagnostic[] }
  } catch {
    throw new Error(`oxlint non-JSON output:\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`)
  }
  return parsed.diagnostics ?? []
}

afterAll(() => {
  for (const dir of tempDirs) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('@thecuvii/lint preset layers', () => {
  it('loads core cleanly and catches any, as, default export, and mutating sort', () => {
    const diagnostics = lintWithLayers(['core'], {
      'src/bad-module.ts': [
        'export default function badModule(items: any[]): number[] {',
        '  const copy = items as number[]',
        '  return copy.sort((a, b) => a - b)',
        '}',
      ].join('\n'),
    })

    const codes = new Set(diagnostics.map((d) => d.code))
    expect(codes.has('typescript(no-explicit-any)')).toBe(true)
    expect(codes.has('typescript(consistent-type-assertions)')).toBe(true)
    expect(codes.has('import(no-default-export)')).toBe(true)
    expect(codes.has('unicorn(no-array-sort)')).toBe(true)
  })

  it('loads react + next layers cleanly and flags effect/next issues', () => {
    const diagnostics = lintWithLayers(['core', 'react', 'next'], {
      'src/app/page.tsx': [
        "import { useEffect, useState } from 'react'",
        'export default function Page() {',
        '  const [count, setCount] = useState(0)',
        '  useEffect(() => {',
        '    setCount(1)',
        '  }, [])',
        '  return <button>{count}</button>',
        '}',
      ].join('\n'),
    })

    const codes = new Set(diagnostics.map((d) => d.code))
    expect(codes.has('react(button-has-type)')).toBe(true)
    expect(codes.has('eslint(no-restricted-imports)')).toBe(true)
  })

  it('loads solid layer cleanly via eslint-plugin-solid v2 and flags destructured props + react imports', () => {
    const diagnostics = lintWithLayers(['core', 'solid'], {
      'src/badge-view.tsx': [
        "import { useState } from 'react'",
        'export function BadgeView({ label }: { label: string }) {',
        '  const _unused = useState',
        '  return <div className="badge">{label}</div>',
        '}',
      ].join('\n'),
    })

    const codes = new Set(diagnostics.map((d) => d.code))
    expect(codes.has('solid(no-destructure)')).toBe(true)
    expect(codes.has('solid(no-react-specific-props)')).toBe(true)
    expect(codes.has('eslint(no-restricted-imports)')).toBe(true)
  })

  it('loads optional imports layer and bans parent relative imports', () => {
    const diagnostics = lintWithLayers(['core', 'imports'], {
      'src/nested/feature.ts': [
        "import { value } from '../root-value.ts'",
        'export function feature(): number { return value }',
      ].join('\n'),
      'src/root-value.ts': 'export const value = 1\n',
    })

    const codes = new Set(diagnostics.map((d) => d.code))
    expect(codes.has('import(no-relative-parent-imports)')).toBe(true)
  })

  it('loads vitest layer cleanly on test files', () => {
    const diagnostics = lintWithLayers(['core', 'vitest'], {
      'src/sample.test.ts': [
        "import { describe, expect, it } from 'vitest'",
        "describe('sample', () => {",
        "  it.only('focused test', () => {",
        '    expect(1).toBe(1)',
        '  })',
        '})',
      ].join('\n'),
    })

    const codes = new Set(diagnostics.map((d) => d.code))
    expect(codes.has('vitest(no-focused-tests)')).toBe(true)
  })
})
