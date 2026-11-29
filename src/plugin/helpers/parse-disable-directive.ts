const DISABLE_DIRECTIVE_RE = /^\s*(oxlint|eslint)-disable(?:-(?:next-line|line))?(?:\s+([\s\S]*))?$/

export interface ParsedDisableDirective {
  tool: string
  rules: string
  reason: string
}

// Parses an oxlint/eslint disable comment into its rule list and `-- reason` suffix.
export function parseDisableDirective(commentValue: string): ParsedDisableDirective | null {
  const match = DISABLE_DIRECTIVE_RE.exec(commentValue)
  if (!match) return null

  const tool = match[1] ?? 'oxlint'
  const rest = (match[2] ?? '').trim()
  const separatorIndex = rest.indexOf('--')

  if (separatorIndex === -1) {
    return { tool, rules: rest, reason: '' }
  }

  return {
    tool,
    rules: rest.slice(0, separatorIndex).trim(),
    reason: rest.slice(separatorIndex + 2).trim(),
  }
}
