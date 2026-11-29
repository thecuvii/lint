// Renders a standalone `oxfmt.config.ts` using @cuvii/lint/fmt.
export function renderOxfmtConfig(): string {
  return `import { defineConfig } from 'oxfmt'
import fmt from '@cuvii/lint/fmt'

export default defineConfig({
  ...fmt,
})
`
}
