#!/usr/bin/env node
import { resolve } from 'node:path'
import { runInit } from './run-init.ts'

function main(): void {
  const args = process.argv.slice(2)
  const command = args[0]

  if (!command || command === '--help' || command === '-h') {
    console.log(
      [
        'Usage: cuvii-lint init [--cwd <dir>] [--imports] [--no-agents] [--dry-run]',
        '',
        'Detects frameworks in package.json, writes oxlint/oxfmt configs (or prints a Vite+ snippet),',
        'and syncs the managed code-standards block into AGENTS.md.',
      ].join('\n'),
    )
    return
  }

  if (command !== 'init') {
    console.error(`Unknown command: ${command}. Run 'cuvii-lint --help'.`)
    process.exitCode = 1
    return
  }

  const cwdFlagIndex = args.indexOf('--cwd')
  const cwdArg = cwdFlagIndex !== -1 ? args[cwdFlagIndex + 1] : undefined
  const cwd = cwdArg ? resolve(cwdArg) : process.cwd()
  const dryRun = args.includes('--dry-run')
  const includeImports = args.includes('--imports')
  const writeAgents = !args.includes('--no-agents')

  const result = runInit({ cwd, dryRun, includeImports, writeAgents })
  const prefix = dryRun ? '[dry-run] ' : ''

  console.log(`${prefix}Mode: ${result.mode}`)
  console.log(`${prefix}Layers: ${['core', ...result.layers].join(', ')}`)
  if (result.writtenFiles.length > 0) {
    console.log(`${prefix}Files: ${result.writtenFiles.join(', ')}`)
  }
  if (result.vitePlusSnippet) {
    console.log('\nAdd to vite.config.ts:\n')
    console.log(result.vitePlusSnippet)
  }
}

main()
