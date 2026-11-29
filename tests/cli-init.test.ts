import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vite-plus/test'
import { detectProject } from '../src/cli/detect-project.ts'
import { AGENTS_END_MARKER, AGENTS_START_MARKER } from '../src/cli/render-agents-snippet.ts'
import { runInit } from '../src/cli/run-init.ts'
import { upsertAgentsSection } from '../src/cli/upsert-agents-section.ts'

const REPO_ROOT = resolve(import.meta.dirname, '..')
const CLI_DIST = join(REPO_ROOT, 'dist/cli.mjs')
const tempDirs: string[] = []

function makeTempProject(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'cuvii-lint-cli-'))
  tempDirs.push(dir)
  for (const [name, content] of Object.entries(files)) {
    const abs = join(dir, name)
    mkdirSync(dirname(abs), { recursive: true })
    writeFileSync(abs, content, 'utf8')
  }
  return dir
}

afterAll(() => {
  for (const dir of tempDirs) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('cuvii-lint init CLI', () => {
  it('detects standalone Next.js + React + ~/ alias projects and generates createOxlintConfig', () => {
    const dir = makeTempProject({
      'package.json': JSON.stringify({
        dependencies: { next: '15.0.0', react: '19.0.0' },
        devDependencies: { 'oxlint-tsgolint': '1.0.0', vitest: '4.0.0' },
      }),
      'tsconfig.json': JSON.stringify({
        compilerOptions: { paths: { '~/*': ['./src/*'] } },
      }),
    })

    const detected = detectProject(dir)
    expect(detected.mode).toBe('standalone')
    expect(detected.layers).toEqual(['react', 'next', 'vitest', 'imports'])
    expect(detected.hasTypeAware).toBe(true)

    const result = runInit({ cwd: dir })
    expect(result.writtenFiles).toEqual(['oxlint.config.ts', 'oxfmt.config.ts', 'AGENTS.md'])
    expect(result.skippedFiles).toEqual([])

    const oxlintFile = readFileSync(join(dir, 'oxlint.config.ts'), 'utf8')
    expect(oxlintFile).toContain("import { createOxlintConfig } from '@cuvii/lint'")
    expect(oxlintFile).toContain("import react from '@cuvii/lint/react'")
    expect(oxlintFile).toContain("import next from '@cuvii/lint/next'")
    expect(oxlintFile).toContain('typeAware: true')

    const agentsFile = readFileSync(join(dir, 'AGENTS.md'), 'utf8')
    expect(agentsFile).toContain(AGENTS_START_MARKER)
    expect(agentsFile).toContain(AGENTS_END_MARKER)
  })

  it('preserves existing config files unless --force is passed', () => {
    const dir = makeTempProject({
      'package.json': JSON.stringify({ dependencies: { react: '19.0.0' } }),
      'oxlint.config.ts': '// user custom oxlint config\n',
      'oxfmt.config.ts': '// user custom oxfmt config\n',
    })

    const first = runInit({ cwd: dir })
    expect(first.skippedFiles).toEqual(['oxlint.config.ts', 'oxfmt.config.ts'])
    expect(readFileSync(join(dir, 'oxlint.config.ts'), 'utf8')).toBe(
      '// user custom oxlint config\n',
    )

    const forced = runInit({ cwd: dir, force: true })
    expect(forced.skippedFiles).toEqual([])
    expect(forced.writtenFiles).toContain('oxlint.config.ts')
    expect(readFileSync(join(dir, 'oxlint.config.ts'), 'utf8')).toContain('createOxlintConfig')
  })

  it('prints help for `cuvii-lint init --help` without writing any files', () => {
    const dir = makeTempProject({
      'package.json': JSON.stringify({ dependencies: { react: '19.0.0' } }),
    })

    const stdout = execFileSync(process.execPath, [CLI_DIST, 'init', '--help', '--cwd', dir], {
      encoding: 'utf8',
    })
    expect(stdout).toContain('Usage: cuvii-lint init')
    expect(existsSync(join(dir, 'oxlint.config.ts'))).toBe(false)
    expect(existsSync(join(dir, 'AGENTS.md'))).toBe(false)
  })

  it('detects Vite+ Solid 2.x projects and avoids Solid 1.x or mixed React+Solid collisions', () => {
    const solidV2Dir = makeTempProject({
      'package.json': JSON.stringify({
        dependencies: { 'solid-js': '^2.0.4' },
        devDependencies: { 'vite-plus': '1.8.0', '@playwright/test': '1.65.0' },
      }),
    })
    const solidV2 = runInit({ cwd: solidV2Dir })
    expect(solidV2.mode).toBe('vite-plus')
    expect(solidV2.layers).toEqual(['solid', 'vitest', 'playwright'])
    expect(solidV2.vitePlusSnippet).toContain('createVitePlusConfig')

    const solidV1Dir = makeTempProject({
      'package.json': JSON.stringify({ dependencies: { 'solid-js': '^1.9.5' } }),
    })
    const solidV1 = detectProject(solidV1Dir)
    expect(solidV1.layers).toEqual([])
    expect(solidV1.warnings).toHaveLength(1)

    const mixedDir = makeTempProject({
      'package.json': JSON.stringify({
        dependencies: { react: '^19.0.0', 'solid-js': '^2.0.4' },
      }),
    })
    const mixed = detectProject(mixedDir)
    expect(mixed.layers).toEqual([])
    expect(mixed.warnings).toHaveLength(1)
  })

  it('detects framework layers from monorepo workspace packages and pnpm catalogs', () => {
    const pnpmSolidMono = makeTempProject({
      'package.json': JSON.stringify({
        devDependencies: { 'vite-plus': 'catalog:' },
      }),
      'pnpm-workspace.yaml': [
        'packages:',
        "  - 'apps/*'",
        "  - 'packages/*'",
        '',
        'catalog:',
        "  'solid-js': ^2.0.4",
        '  vite-plus: ^1.8.0',
      ].join('\n'),
      'apps/web/package.json': JSON.stringify({
        dependencies: { 'solid-js': 'catalog:' },
      }),
    })
    const detectedSolid = detectProject(pnpmSolidMono)
    expect(detectedSolid.mode).toBe('vite-plus')
    expect(detectedSolid.layers).toEqual(['solid', 'vitest'])
    expect(detectedSolid.warnings).toEqual([])

    const npmReactMono = makeTempProject({
      'package.json': JSON.stringify({
        workspaces: ['apps/*'],
        devDependencies: { '@playwright/test': '^1.65.0' },
      }),
      'apps/web/package.json': JSON.stringify({
        dependencies: { react: '^19.3.0' },
      }),
    })
    const detectedReact = detectProject(npmReactMono)
    expect(detectedReact.mode).toBe('standalone')
    expect(detectedReact.layers).toEqual(['react', 'playwright'])
  })

  it('updates AGENTS.md idempotently and refuses unbalanced markers to prevent data loss', () => {
    const initial = `# Project\n\n${AGENTS_START_MARKER}\nold\n${AGENTS_END_MARKER}\n\n## Tail\n`
    const updated = upsertAgentsSection(
      initial,
      `${AGENTS_START_MARKER}\nnew\n${AGENTS_END_MARKER}`,
    )
    expect(updated).toBe(
      `# Project\n\n${AGENTS_START_MARKER}\nnew\n${AGENTS_END_MARKER}\n\n## Tail\n`,
    )

    const broken = `# Project\n\n${AGENTS_START_MARKER}\nuser prose that must never be deleted\n`
    expect(() =>
      upsertAgentsSection(broken, `${AGENTS_START_MARKER}\nnew\n${AGENTS_END_MARKER}`),
    ).toThrow(/Malformed AGENTS\.md markers/)
  })
})
