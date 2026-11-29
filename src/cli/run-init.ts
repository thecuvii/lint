import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { detectProject } from './detect-project.ts'
import { renderAgentsSnippet } from './render-agents-snippet.ts'
import { renderOxfmtConfig } from './render-oxfmt-config.ts'
import { renderOxlintConfig } from './render-oxlint-config.ts'
import { renderVitePlusSnippet } from './render-vite-plus-snippet.ts'
import { upsertAgentsSection } from './upsert-agents-section.ts'

export interface InitOptions {
  cwd: string
  dryRun?: boolean
  includeImports?: boolean
  writeAgents?: boolean
}

export interface InitResult {
  mode: 'vite-plus' | 'standalone'
  layers: string[]
  writtenFiles: string[]
  vitePlusSnippet?: string
}

// Initializes @thecuvii/lint configs and AGENTS.md guidance for a target repository.
export function runInit(options: InitOptions): InitResult {
  const project = detectProject(options.cwd)
  if (options.includeImports && !project.layers.includes('imports')) {
    project.layers.push('imports')
  }

  const writtenFiles: string[] = []
  let vitePlusSnippet: string | undefined

  if (project.mode === 'standalone') {
    const oxlintPath = join(options.cwd, 'oxlint.config.ts')
    const oxfmtPath = join(options.cwd, 'oxfmt.config.ts')
    if (!options.dryRun) {
      writeFileSync(oxlintPath, renderOxlintConfig(project), 'utf8')
      writeFileSync(oxfmtPath, renderOxfmtConfig(), 'utf8')
    }
    writtenFiles.push('oxlint.config.ts', 'oxfmt.config.ts')
  } else {
    vitePlusSnippet = renderVitePlusSnippet(project)
  }

  if (options.writeAgents !== false) {
    const agentsPath = join(options.cwd, 'AGENTS.md')
    const existing = existsSync(agentsPath) ? readFileSync(agentsPath, 'utf8') : ''
    const nextContent = upsertAgentsSection(existing, renderAgentsSnippet(project))
    if (!options.dryRun) {
      writeFileSync(agentsPath, nextContent, 'utf8')
    }
    writtenFiles.push('AGENTS.md')
  }

  return {
    mode: project.mode,
    layers: project.layers,
    writtenFiles,
    vitePlusSnippet,
  }
}
