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
  force?: boolean
  includeImports?: boolean
  writeAgents?: boolean
}

export interface InitResult {
  mode: 'vite-plus' | 'standalone'
  layers: string[]
  writtenFiles: string[]
  skippedFiles: string[]
  warnings: string[]
  vitePlusSnippet?: string
}

// Initializes @thecuvii/lint configs and AGENTS.md guidance without clobbering existing config files.
export function runInit(options: InitOptions): InitResult {
  const project = detectProject(options.cwd)
  if (options.includeImports && !project.layers.includes('imports')) {
    project.layers.push('imports')
  }

  const writtenFiles: string[] = []
  const skippedFiles: string[] = []
  let vitePlusSnippet: string | undefined

  const writeConfigSafely = (filename: string, content: string) => {
    const absPath = join(options.cwd, filename)
    if (existsSync(absPath) && !options.force) {
      skippedFiles.push(filename)
      return
    }
    if (!options.dryRun) {
      writeFileSync(absPath, content, 'utf8')
    }
    writtenFiles.push(filename)
  }

  if (project.mode === 'standalone') {
    writeConfigSafely('oxlint.config.ts', renderOxlintConfig(project))
    writeConfigSafely('oxfmt.config.ts', renderOxfmtConfig())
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
    skippedFiles,
    warnings: project.warnings,
    vitePlusSnippet,
  }
}
