import type { OxlintConfig } from 'oxlint'
import { sharedIgnorePatterns } from './shared/ignores.ts'
import { resolveCuviiPluginPath } from './shared/resolve-cuvii-plugin-path.ts'
import { routeAndConfigOverrides } from './shared/route-patterns.ts'
import { testFileOverrides } from './shared/test-overrides.ts'
import { curatedUnicornRules } from './shared/unicorn-rules.ts'

// Unified core preset combining native correctness, type honesty, curated unicorn rules,
// and lightweight syntax-only cuvii JS rules. No separate strict tier.
export const core: OxlintConfig = {
  plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'import'],
  jsPlugins: [{ name: 'cuvii', specifier: resolveCuviiPluginPath() }],
  categories: {
    correctness: 'error',
  },
  env: {
    browser: true,
    node: true,
    es2024: true,
  },
  ignorePatterns: sharedIgnorePatterns,
  rules: {
    ...curatedUnicornRules,

    // Type honesty: prevent silent escape hatches; require explicit, justified disables for rare casts.
    'typescript/no-explicit-any': 'error',
    'typescript/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
    'typescript/ban-ts-comment': [
      'error',
      {
        'ts-expect-error': 'allow-with-description',
        'ts-ignore': true,
        'ts-nocheck': true,
        'ts-check': false,
        minimumDescriptionLength: 3,
      },
    ],
    // Warn rather than error so existing projects can burn down `!` incrementally.
    'typescript/no-non-null-assertion': 'warn',
    // Prefer inline `import { type Foo }` when mixing values/types while keeping pure type imports side-effect-free.
    'typescript/consistent-type-imports': [
      'error',
      { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
    ],
    'typescript/no-import-type-side-effects': 'error',
    'typescript/no-namespace': 'error',
    'typescript/prefer-as-const': 'error',

    // Module graph hygiene and anti-slop guardrails.
    'import/no-cycle': ['error', { ignoreTypes: true }],
    'import/no-self-import': 'error',
    'import/no-default-export': 'error',
    'import/no-duplicates': 'error',
    'import/no-empty-named-blocks': 'error',
    'import/first': 'error',
    'max-depth': ['error', 4],
    'no-empty': ['error', { allowEmptyCatch: false }],
    'no-console': ['error', { allow: ['warn', 'error'] }],
    'no-param-reassign': ['error', { props: false }],
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'no-var': 'error',
    'prefer-const': 'error',

    // Opinionated cuvii rules (syntax-only AST visitors).
    'cuvii/one-function-per-file': 'error',
    'cuvii/prefer-object-params': ['error', { maxParams: 2 }],
    'cuvii/english-comments': 'error',
    'cuvii/require-disable-reason': 'error',
    'cuvii/filename-matches-export': 'warn',
  },
  overrides: [...routeAndConfigOverrides, ...testFileOverrides],
}

// oxlint-disable-next-line import/no-default-export -- subpath preset ergonomics
export default core
