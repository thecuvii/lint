import { AGENTS_END_MARKER, AGENTS_START_MARKER } from './render-agents-snippet.ts'

// Inserts or replaces the managed @thecuvii/lint block in an AGENTS.md document.
export function upsertAgentsSection(existing: string, snippet: string): string {
  const start = existing.indexOf(AGENTS_START_MARKER)
  const end = existing.indexOf(AGENTS_END_MARKER)

  if (start !== -1 && end !== -1 && end >= start) {
    const before = existing.slice(0, start)
    const after = existing.slice(end + AGENTS_END_MARKER.length)
    return `${before}${snippet}${after}`
  }

  const trimmed = existing.trimEnd()
  if (!trimmed) return `${snippet}\n`
  return `${trimmed}\n\n${snippet}\n`
}
