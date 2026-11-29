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
  filename?: string
}

function lintWithLayers(layers: string[], files: Record<string, string>): LintDiagnostic[] {
  const dir = mkdtempSync(join(tmpdir(), 'cuvii-lint-preset-'))
  tempDirs.push(dir)

  for (const [relPath, content] of Object.entries(files)) {
    const abs = join(dir, relPath)
    mkdirSync(resolve(abs, '..'), { recursive: true })
    writeFileSync(abs, content, 'utf8')
  }

  const extraLayers = layers.filter((layer) => layer !== 'core')
  const imports = [
    `import { createOxlintConfig } from ${JSON.stringify(join(DIST_DIR, 'index.mjs'))}`,
    ...extraLayers.map(
      (layer, index) =>
        `import layer${index} from ${JSON.stringify(join(DIST_DIR, `${layer}.mjs`))}`,
    ),
  ]
  const extendList = extraLayers.map((_, index) => `layer${index}`).join(', ')

  writeFileSync(
    join(dir, 'oxlint.config.ts'),
    `${imports.join('\n')}\nexport default createOxlintConfig({ extends: [${extendList}] })\n`,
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

describe('@cuvii/lint preset layers', () => {
  it('loads core cleanly, catches violations, and honors hoisted ignorePatterns on generated files', () => {
    const diagnostics = lintWithLayers(['core'], {
      'src/bad-module.ts': [
        'export default function badModule(items: any[]): number[] {',
        '  const copy = items as number[]',
        '  return copy.sort((a, b) => a - b)',
        '}',
      ].join('\n'),
      'src/routeTree.gen.ts': 'export default function gen(x: any) { return x as string }\n',
      '.output/server.ts': 'export default function emitted(x: any) { return x as string }\n',
    })

    const codes = new Set(diagnostics.map((d) => d.code))
    expect(codes.has('typescript(no-explicit-any)')).toBe(true)
    expect(codes.has('typescript(consistent-type-assertions)')).toBe(true)
    expect(codes.has('import(no-default-export)')).toBe(true)
    expect(codes.has('unicorn(no-array-sort)')).toBe(true)

    const ignoredHits = diagnostics.filter(
      (d) => d.filename?.includes('routeTree.gen.ts') || d.filename?.includes('.output/'),
    )
    expect(ignoredHits).toEqual([])
  })

  it('excludes unicorn rules that conflict with Oxfmt, type-aware rules, strict TS returns, and Effect TaggedError', () => {
    const diagnostics = lintWithLayers(['core'], {
      'src/compatible-patterns.ts': [
        'const Schema = {',
        '  TaggedError: (_tag: string) => class BaseError extends Error {},',
        '}',
        '',
        'export class NotFoundError extends Schema.TaggedError("NotFoundError") {}',
        '',
        'export function compatiblePatterns(input: string): string[] | undefined {',
        '  const hexMask = 0xff',
        '  if (input.length === hexMask) return undefined',
        '  return Array.from(input)',
        '}',
      ].join('\n'),
    })

    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([])
  })

  it('loads react + next layers cleanly, enforces hoisted Link a11y + React Compiler, and allows colocated Next route exports', () => {
    const diagnostics = lintWithLayers(['core', 'react', 'next'], {
      'src/app/page.tsx': [
        "import Link from 'next/link'",
        "import { useEffect, useState } from 'react'",
        'export function generateMetadata() {',
        "  return { title: 'Home' }",
        '}',
        'export default function Page() {',
        '  const [count, setCount] = useState(0)',
        '  useEffect(() => {',
        '    setCount(1)',
        '  }, [])',
        '  return (',
        '    <div>',
        '      <Link href="/about" />',
        '      <button>{count}</button>',
        '    </div>',
        '  )',
        '}',
      ].join('\n'),
      'src/app/api/items/route.ts': [
        'export function GET() { return Response.json({ ok: true }) }',
        'export function POST() { return Response.json({ created: true }) }',
      ].join('\n'),
    })

    const codes = new Set(diagnostics.map((d) => d.code))
    expect(codes.has('react(button-has-type)')).toBe(true)
    expect(codes.has('react(set-state-in-effect)')).toBe(true)
    expect(codes.has('jsx-a11y(anchor-has-content)')).toBe(true)
    expect(codes.has('eslint(no-restricted-imports)')).toBe(true)
    expect(codes.has('cuvii(one-function-per-file)')).toBe(false)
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
