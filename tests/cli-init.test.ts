import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vite-plus/test'
import { detectProject } from '../src/cli/detect-project.ts'
import { AGENTS_END_MARKER, AGENTS_START_MARKER } from '../src/cli/render-agents-snippet.ts'
import { runInit } from '../src/cli/run-init.ts'
import { upsertAgentsSection } from '../src/cli/upsert-agents-section.ts'

const tempDirs: string[] = []

function makeTempProject(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'cuvii-lint-cli-'))
  tempDirs.push(dir)
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dir, name), content, 'utf8')
  }
  return dir
}

afterAll(() => {
  for (const dir of tempDirs) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('cuvii-lint init CLI', () => {
  it('detects standalone Next.js + React + ~/ alias projects and generates configs', () => {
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

    const oxlintFile = readFileSync(join(dir, 'oxlint.config.ts'), 'utf8')
    expect(oxlintFile).toContain("import react from '@thecuvii/lint/react'")
    expect(oxlintFile).toContain("import next from '@thecuvii/lint/next'")
    expect(oxlintFile).toContain('typeAware: true')

    const agentsFile = readFileSync(join(dir, 'AGENTS.md'), 'utf8')
    expect(agentsFile).toContain(AGENTS_START_MARKER)
    expect(agentsFile).toContain(AGENTS_END_MARKER)
  })

  it('detects Vite+ Solid projects and returns a vite.config.ts snippet without overwriting vite.config.ts', () => {
    const dir = makeTempProject({
      'package.json': JSON.stringify({
        dependencies: { 'solid-js': '2.0.4' },
        devDependencies: { 'vite-plus': '1.8.0', '@playwright/test': '1.65.0' },
      }),
    })

    const result = runInit({ cwd: dir })
    expect(result.mode).toBe('vite-plus')
    expect(result.layers).toEqual(['solid', 'vitest', 'playwright'])
    expect(result.writtenFiles).toEqual(['AGENTS.md'])
    expect(result.vitePlusSnippet).toContain('createVitePlusConfig')
    expect(result.vitePlusSnippet).toContain("import solid from '@thecuvii/lint/solid'")
  })

  it('updates the managed AGENTS.md block idempotently', () => {
    const initial = `# Project\n\n${AGENTS_START_MARKER}\nold\n${AGENTS_END_MARKER}\n\n## Tail\n`
    const updated = upsertAgentsSection(
      initial,
      `${AGENTS_START_MARKER}\nnew\n${AGENTS_END_MARKER}`,
    )
    expect(updated).toBe(
      `# Project\n\n${AGENTS_START_MARKER}\nnew\n${AGENTS_END_MARKER}\n\n## Tail\n`,
    )
  })
})
