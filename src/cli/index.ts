#!/usr/bin/env node
import { resolve } from 'node:path'
import { runInit } from './run-init.ts'

const KNOWN_FLAGS = new Set([
  '--help',
  '-h',
  '--dry-run',
  '--force',
  '--imports',
  '--no-agents',
  '--cwd',
])

function main(): void {
  const args = process.argv.slice(2)
  const command = args[0]

  if (!command || args.includes('--help') || args.includes('-h')) {
    console.log(
      [
        'Usage: cuvii-lint init [--cwd <dir>] [--imports] [--no-agents] [--force] [--dry-run]',
        '',
        'Detects frameworks in package.json, writes oxlint/oxfmt configs (skipping existing files unless --force),',
        'prints a Vite+ snippet for vite-plus repos, and syncs the managed code-standards block into AGENTS.md.',
      ].join('\n'),
    )
    return
  }

  if (command !== 'init') {
    console.error(`Unknown command: ${command}. Run 'cuvii-lint --help'.`)
    process.exitCode = 1
    return
  }

  for (let index = 1; index < args.length; index += 1) {
    const token = args[index]
    if (!token) continue
    if (token === '--cwd') {
      index += 1
      continue
    }
    if (!KNOWN_FLAGS.has(token)) {
      console.error(`Unknown option: ${token}. Run 'cuvii-lint --help'.`)
      process.exitCode = 1
      return
    }
  }

  const cwdFlagIndex = args.indexOf('--cwd')
  const cwdArg = cwdFlagIndex !== -1 ? args[cwdFlagIndex + 1] : undefined
  if (cwdFlagIndex !== -1 && (!cwdArg || cwdArg.startsWith('-'))) {
    console.error("Missing directory path after '--cwd'.")
    process.exitCode = 1
    return
  }

  const cwd = cwdArg ? resolve(cwdArg) : process.cwd()
  const dryRun = args.includes('--dry-run')
  const force = args.includes('--force')
  const includeImports = args.includes('--imports')
  const writeAgents = !args.includes('--no-agents')

  const result = runInit({ cwd, dryRun, force, includeImports, writeAgents })
  const prefix = dryRun ? '[dry-run] ' : ''

  console.log(`${prefix}Mode: ${result.mode}`)
  console.log(`${prefix}Layers: ${['core', ...result.layers].join(', ')}`)
  if (result.writtenFiles.length > 0) {
    console.log(`${prefix}Written: ${result.writtenFiles.join(', ')}`)
  }
  if (result.skippedFiles.length > 0) {
    console.log(
      `${prefix}Skipped existing (pass --force to overwrite): ${result.skippedFiles.join(', ')}`,
    )
  }
  for (const warning of result.warnings) {
    console.warn(`Warning: ${warning}`)
  }
  if (result.vitePlusSnippet) {
    console.log('\nAdd to vite.config.ts:\n')
    console.log(result.vitePlusSnippet)
  }
}

main()
