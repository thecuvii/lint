import type { OxlintOverride } from 'oxlint'

// Test files legitimately group fixtures/helpers and construct partial mocks with assertions.
export const testFileOverrides: OxlintOverride[] = [
  {
    files: [
      '**/*.{test,spec}.{js,jsx,ts,tsx,mjs,mts}',
      '**/tests/**/*.{js,jsx,ts,tsx,mjs,mts}',
      '**/__tests__/**/*.{js,jsx,ts,tsx,mjs,mts}',
    ],
    rules: {
      'typescript/consistent-type-assertions': 'off',
      'typescript/no-non-null-assertion': 'off',
      'cuvii/one-function-per-file': 'off',
      'cuvii/prefer-object-params': 'off',
      'cuvii/filename-matches-export': 'off',
      'import/no-default-export': 'off',
      'no-console': 'off',
      'max-depth': 'off',
    },
  },
]
