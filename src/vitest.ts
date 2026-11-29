import type { OxlintConfig } from 'oxlint'

// Vitest layer: enables Vitest correctness rules scoped strictly to test files.
export const vitest: OxlintConfig = {
  plugins: ['vitest'],
  overrides: [
    {
      files: ['**/*.{test,spec}.{js,jsx,ts,tsx,mjs,mts}'],
      rules: {
        'vitest/expect-expect': 'error',
        'vitest/no-disabled-tests': 'warn',
        'vitest/no-duplicate-hooks': 'error',
        'vitest/no-focused-tests': 'error',
        'vitest/no-identical-title': 'error',
        'vitest/no-standalone-expect': 'error',
        'vitest/no-test-return-statement': 'error',
        'vitest/prefer-to-be': 'error',
        'vitest/prefer-to-have-length': 'error',
        'vitest/valid-describe-callback': 'error',
        'vitest/valid-expect': 'error',
        'vitest/valid-title': 'error',
      },
    },
  ],
}

// oxlint-disable-next-line import/no-default-export -- subpath preset ergonomics
export default vitest
