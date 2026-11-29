// Renders a standalone `oxfmt.config.ts` using @thecuvii/lint/fmt.
export function renderOxfmtConfig(): string {
  return `import { defineConfig } from 'oxfmt'
import fmt from '@thecuvii/lint/fmt'

export default defineConfig({
  ...fmt,
})
`
}
