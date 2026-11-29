import type { OxlintConfig } from 'oxlint'

// Playwright E2E layer: relaxes production module constraints inside end-to-end specs.
export const playwright: OxlintConfig = {
  overrides: [
    {
      files: [
        '**/e2e/**/*.{js,jsx,ts,tsx,mjs,mts}',
        '**/*.e2e.{js,jsx,ts,tsx,mjs,mts}',
        '**/playwright/**/*.{js,jsx,ts,tsx,mjs,mts}',
      ],
      rules: {
        'typescript/consistent-type-assertions': 'off',
        'typescript/no-non-null-assertion': 'off',
        'cuvii/one-function-per-file': 'off',
        'cuvii/prefer-object-params': 'off',
        'cuvii/filename-matches-export': 'off',
        'no-console': 'off',
        'max-depth': 'off',
      },
    },
  ],
}

// oxlint-disable-next-line import/no-default-export -- subpath preset ergonomics
export default playwright
