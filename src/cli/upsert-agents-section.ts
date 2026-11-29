import { AGENTS_END_MARKER, AGENTS_START_MARKER } from './render-agents-snippet.ts'

// Inserts or replaces the managed @thecuvii/lint block in an AGENTS.md document.
// Refuses to mutate files with unbalanced start/end markers so user content is never lost.
export function upsertAgentsSection(existing: string, snippet: string): string {
  const start = existing.indexOf(AGENTS_START_MARKER)
  const end = existing.indexOf(AGENTS_END_MARKER)

  if ((start !== -1) !== (end !== -1) || (start !== -1 && end < start)) {
    throw new Error(
      `Malformed AGENTS.md markers: found unbalanced '${AGENTS_START_MARKER}' / '${AGENTS_END_MARKER}'. Fix or remove the stray marker before running init.`,
    )
  }

  if (start !== -1 && end !== -1) {
    const before = existing.slice(0, start)
    const after = existing.slice(end + AGENTS_END_MARKER.length)
    return `${before}${snippet}${after}`
  }

  const trimmed = existing.trimEnd()
  if (!trimmed) return `${snippet}\n`
  return `${trimmed}\n\n${snippet}\n`
}
