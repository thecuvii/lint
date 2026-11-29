import type { OxlintConfig } from 'oxlint'
import { jsxA11yRules } from './shared/jsx-a11y-rules.ts'

// React layer: Hooks, native React Compiler rules, JSX correctness, accessibility, and effect guardrails.
export const react: OxlintConfig = {
  plugins: ['react', 'jsx-a11y'],
  settings: {
    react: {
      linkComponents: ['Link'],
    },
    'jsx-a11y': {
      components: {
        Link: 'a',
      },
    },
  },
  rules: {
    ...jsxA11yRules,

    // Hooks correctness.
    'react/rules-of-hooks': 'error',
    'react/exhaustive-deps': 'error',

    // Native Rust React Compiler rules (catch derived-state effects and render impurities without JS plugins).
    'react/purity': 'error',
    'react/immutability': 'error',
    'react/refs': 'error',
    'react/set-state-in-render': 'error',
    'react/set-state-in-effect': 'error',
    'react/no-deriving-state-in-effects': 'error',
    'react/static-components': 'error',
    'react/preserve-manual-memoization': 'error',
    'react/use-memo': 'error',
    'react/globals': 'error',
    'react/error-boundaries': 'error',
    'react/unsupported-syntax': 'error',

    // React JSX correctness and HMR safety.
    'react/jsx-key': 'error',
    'react/no-array-index-key': 'warn',
    'react/no-unstable-nested-components': 'error',
    'react/jsx-no-constructed-context-values': 'error',
    'react/no-object-type-as-default-prop': 'error',
    'react/no-children-prop': 'error',
    'react/no-danger-with-children': 'error',
    'react/no-unknown-property': 'error',
    'react/button-has-type': 'error',
    'react/jsx-no-comment-textnodes': 'error',
    'react/jsx-no-target-blank': 'error',
    'react/jsx-no-script-url': 'error',
    'react/void-dom-elements-no-children': 'error',
    'react/only-export-components': ['error', { allowConstantExport: true }],
    'react/self-closing-comp': 'error',
    'react/jsx-no-useless-fragment': 'error',

    // Warn on direct effect imports so external-system sync stays intentional while Compiler rules block misuse.
    'no-restricted-imports': [
      'warn',
      {
        paths: [
          {
            name: 'react',
            importNames: ['useEffect', 'useLayoutEffect'],
            message:
              'Prefer derived state, event handlers, or router loaders over effects. Disable with a reason when synchronizing with an external system.',
          },
        ],
      },
    ],
  },
}

// oxlint-disable-next-line import/no-default-export -- subpath preset ergonomics
export default react
