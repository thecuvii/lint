import type { OxlintConfig } from 'oxlint'

// Optional layer for projects that use a root path alias (e.g. `~/`) for cross-directory imports
// instead of climbing parent directories with `../`.
export const imports: OxlintConfig = {
  plugins: ['import'],
  rules: {
    'import/no-relative-parent-imports': 'error',
  },
}

// oxlint-disable-next-line import/no-default-export -- subpath preset ergonomics
export default imports
