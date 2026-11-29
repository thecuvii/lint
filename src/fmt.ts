import type { OxfmtConfig } from 'oxfmt'
import { sharedIgnorePatterns } from './shared/ignores.ts'

// Shared Oxfmt configuration: single quotes, no semicolons, trailing commas, 100-column print width.
export const fmt: OxfmtConfig = {
  printWidth: 100,
  singleQuote: true,
  jsxSingleQuote: false,
  semi: false,
  trailingComma: 'all',
  ignorePatterns: sharedIgnorePatterns,
}

// oxlint-disable-next-line import/no-default-export -- subpath preset ergonomics
export default fmt
