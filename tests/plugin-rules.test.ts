import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vite-plus/test'

const REPO_ROOT = resolve(import.meta.dirname, '..')
const OXLINT_BIN = join(REPO_ROOT, 'node_modules/.bin/oxlint')
const INDEX_DIST = join(REPO_ROOT, 'dist/index.mjs')

const tempDirs: string[] = []

interface LintDiagnostic {
  ruleId?: string
  code?: string
  message: string
  severity: string
  filename?: string
}

function runOxlintFixture(
  files: Record<string, string>,
  extraImports: string[] = [],
): LintDiagnostic[] {
  const dir = mkdtempSync(join(tmpdir(), 'cuvii-lint-plugin-'))
  tempDirs.push(dir)

  for (const [relPath, content] of Object.entries(files)) {
    const abs = join(dir, relPath)
    mkdirSync(resolve(abs, '..'), { recursive: true })
    writeFileSync(abs, content, 'utf8')
  }

  const imports = [
    `import { createOxlintConfig } from ${JSON.stringify(INDEX_DIST)}`,
    ...extraImports.map((path, index) => `import layer${index} from ${JSON.stringify(path)}`),
  ]
  const extendNames = extraImports.map((_, index) => `layer${index}`).join(', ')

  writeFileSync(
    join(dir, 'oxlint.config.ts'),
    `${imports.join('\n')}\nexport default createOxlintConfig({ extends: [${extendNames}] })\n`,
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

describe('cuvii custom JS plugin rules', () => {
  it('enforces one top-level function per file including aliased memo wrappers, while skipping tests', () => {
    const diagnostics = runOxlintFixture({
      'src/parse-value.ts': [
        'export function parseValue(input: string): string {',
        '  return input.trim()',
        '}',
        '',
        'function helper(value: string): string {',
        '  return value.toLowerCase()',
        '}',
        '',
        'export const normalized = helper("A")',
      ].join('\n'),
      'src/aliased-memo.tsx': [
        "import { memo as m } from 'react'",
        'export const CardA = m(() => null)',
        'export const CardB = m(() => null)',
      ].join('\n'),
      'src/parse-value.test.ts': [
        'function fixtureA() { return 1 }',
        'function fixtureB() { return 2 }',
        'export const sum = fixtureA() + fixtureB()',
      ].join('\n'),
    })

    const ruleHits = diagnostics.filter((d) => d.code === 'cuvii(one-function-per-file)')
    expect(ruleHits).toHaveLength(2)
    expect(ruleHits.map((d) => d.filename).toSorted()).toEqual([
      'src/aliased-memo.tsx',
      'src/parse-value.ts',
    ])
  })

  it('requires options objects for >2 positional params including overloads, while skipping callbacks and aliased wrappers', () => {
    const diagnostics = runOxlintFixture({
      'src/create-client.ts': [
        'export function createClient(url: string, token: string, timeoutMs: number): string {',
        '  return `${url}:${token}:${timeoutMs}`',
        '}',
      ].join('\n'),
      'src/overloaded-format.ts': [
        'export function overloadedFormat(a: string, b: string, c: string): string',
        'export function overloadedFormat(...parts: string[]): string {',
        '  return parts.join(":")',
        '}',
      ].join('\n'),
      'src/cached-lookup.ts': [
        "import { cache as wrap } from 'react'",
        'export const cachedLookup = wrap((orgId: string, userId: string, role: string) =>',
        '  `${orgId}:${userId}:${role}`,',
        ')',
      ].join('\n'),
      'src/reduce-items.ts': [
        'export function reduceItems(items: number[]): number {',
        '  const total = items.reduce((acc, item, index) => acc + item + index, 0)',
        '  return total',
        '}',
      ].join('\n'),
      'src/join-tokens.ts': [
        'export function joinTokens(prefix: string, separator: string, ...rest: string[]): string {',
        '  return [prefix, ...rest].join(separator)',
        '}',
      ].join('\n'),
      'src/controller-options.ts': [
        'declare function createController(options: {',
        '  onEvent: (runId: string, action: string, fence: number) => string',
        '  hooks: { transform(code: string, id: string, ssr: boolean): string }',
        '}): void',
        '',
        'export function controllerOptions(): void {',
        '  createController({',
        '    onEvent: (runId, action, fence) => `${runId}:${action}:${fence}`,',
        '    hooks: {',
        '      transform(code, id, ssr) {',
        '        return `${code}:${id}:${String(ssr)}`',
        '      },',
        '    },',
        '  })',
        '}',
      ].join('\n'),
      'src/exported-object-api.ts': [
        'export const exportedObjectApi = {',
        '  compute: (a: number, b: number, c: number) => a + b + c,',
        '}',
      ].join('\n'),
    })

    const ruleHits = diagnostics.filter((d) => d.code === 'cuvii(prefer-object-params)')
    expect(ruleHits).toHaveLength(3)
    expect(ruleHits.map((d) => d.filename).toSorted()).toEqual([
      'src/create-client.ts',
      'src/exported-object-api.ts',
      'src/overloaded-format.ts',
    ])
  })

  it('flags CJK comments while permitting English punctuation and math symbols', () => {
    const diagnostics = runOxlintFixture({
      'src/format-angle.ts': [
        '// Convert radians — preserves π and Δ precision → clamped.',
        '// 中文注释应该被拦截',
        'export function formatAngle(radians: number): string {',
        '  return radians.toFixed(2)',
        '}',
      ].join('\n'),
    })

    const ruleHits = diagnostics.filter((d) => d.code === 'cuvii(english-comments)')
    expect(ruleHits).toHaveLength(1)
  })

  it('requires rule name and reason on disables, and core blocks file-top blanket eslint-disable', () => {
    const diagnostics = runOxlintFixture({
      'src/safe-cast.ts': [
        'export function safeCast(input: unknown): string {',
        '  // oxlint-disable-next-line',
        '  const first = input',
        '  // oxlint-disable-next-line typescript/consistent-type-assertions',
        '  const second = first as string',
        '  // oxlint-disable-next-line typescript/consistent-type-assertions -- validated externally',
        '  const third = second as string',
        '  return third',
        '}',
      ].join('\n'),
      'src/blanket-disable.ts': [
        '/* eslint-disable */',
        'export function blanketDisable(x: number): number { return x }',
      ].join('\n'),
    })

    const reasonHits = diagnostics.filter((d) => d.code === 'cuvii(require-disable-reason)')
    expect(reasonHits).toHaveLength(2)

    const abusiveFiles = diagnostics
      .filter((d) => d.code === 'unicorn(no-abusive-eslint-disable)')
      .map((d) => d.filename)
      .toSorted()
    expect(abusiveFiles).toEqual(['src/blanket-disable.ts', 'src/safe-cast.ts'])
  })

  it('checks filename-to-export alignment including deferred exports while skipping routes and matching constants', () => {
    const diagnostics = runOxlintFixture({
      'src/wrong-name.ts': 'export function actualHelper(x: number): number { return x + 1 }\n',
      'src/deferred-wrong.ts': 'const lookup = (x: number): number => x\nexport { lookup }\n',
      'src/parse-url.ts': 'export function parseURL(x: string): string { return x }\n',
      'src/get-youtube-id.ts': 'export function getYouTubeId(x: string): string { return x }\n',
      'src/bake-full-bleed-3d.ts':
        'export function bakeFullBleed3D(x: number): number { return x }\n',
      'src/settings-panel.tsx': 'export default function SettingsPanel(): string { return "ok" }\n',
      'src/settings-menu.tsx': 'export default function SettingsPanel(): string { return "ok" }\n',
      'src/empty-state-context.ts': [
        'export const EmptyStateContext = { size: "md" }',
        'export function useEmptyStateSize(): string { return EmptyStateContext.size }',
      ].join('\n'),
      'src/routes/$chapter.tsx': 'export function ChapterRoute(): string { return "ok" }\n',
    })

    const ruleHits = diagnostics.filter((d) => d.code === 'cuvii(filename-matches-export)')
    expect(ruleHits).toHaveLength(3)
    expect(ruleHits.map((d) => d.filename).toSorted()).toEqual([
      'src/deferred-wrong.ts',
      'src/settings-menu.tsx',
      'src/wrong-name.ts',
    ])
  })
})
