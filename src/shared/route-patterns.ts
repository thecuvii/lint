import type { OxlintOverride } from 'oxlint'

// File-based routers encode URLs and framework hooks into filenames (`__root.tsx`, `$slug.tsx`,
// `[...slug]/page.tsx`, `+page.ts`) and require default exports on framework config/entry files.
export const routeAndConfigOverrides: OxlintOverride[] = [
  {
    files: [
      '**/routes/**/*.{js,jsx,ts,tsx,mjs,mts}',
      '**/pages/**/*.{js,jsx,ts,tsx,mjs,mts}',
      '**/app/**/{page,layout,loading,error,global-error,not-found,template,default,route,icon,opengraph-image,twitter-image,sitemap,robots,unauthorized,forbidden}.{js,jsx,ts,tsx}',
      '**/app/**/\\[...*\\]/**/*.{js,jsx,ts,tsx}',
      '**/app/**/\\[*\\]/**/*.{js,jsx,ts,tsx}',
      '**/middleware.{js,ts}',
      '**/proxy.{js,ts}',
      '**/instrumentation.{js,ts}',
    ],
    rules: {
      // Framework routers own these filenames, often require default exports, and colocate
      // multiple route exports (`Page` + `generateMetadata`, `GET` + `POST`, `loader` + `action`).
      'unicorn/filename-case': 'off',
      'import/no-default-export': 'off',
      'cuvii/one-function-per-file': 'off',
      'cuvii/filename-matches-export': 'off',
    },
  },
  {
    files: [
      '**/*.config.{js,mjs,cjs,ts,mts,cts}',
      '**/vite.config.*',
      '**/vitest.config.*',
      '**/playwright.config.*',
      '**/panda.config.*',
      '**/postcss.config.*',
      '**/next.config.*',
      '**/oxlint.config.*',
      '**/oxfmt.config.*',
      '**/tsdown.config.*',
      '**/eslint.config.*',
    ],
    rules: {
      // Tooling configuration files expect a default export and may contain helper functions.
      'import/no-default-export': 'off',
      'cuvii/one-function-per-file': 'off',
      'cuvii/filename-matches-export': 'off',
      'no-console': 'off',
    },
  },
  {
    files: ['**/scripts/**/*.{js,mjs,ts,mts}', '**/cli/**/*.{js,mjs,ts,mts}'],
    rules: {
      // CLI and automation scripts intentionally write to stdout/stderr.
      'no-console': 'off',
    },
  },
]
