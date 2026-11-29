import type { OxlintConfig } from 'oxlint'
import { jsxA11yRules } from './shared/jsx-a11y-rules.ts'
import { resolvePackagePluginPath } from './shared/resolve-package-plugin-path.ts'

// Solid 2.0 layer: loads eslint-plugin-solid v2 rules, shared jsx-a11y, and React-import guardrails.
export const solid: OxlintConfig = {
  plugins: ['jsx-a11y'],
  jsPlugins: [{ name: 'solid', specifier: resolvePackagePluginPath('eslint-plugin-solid') }],
  rules: {
    ...jsxA11yRules,

    // Solid assigns DOM refs via `let el!: HTMLElement; <div ref={el} />`; native `no-unassigned-vars`
    // flags those as unassigned, whereas `solid/no-unassigned-vars` understands JSX `ref` bindings.
    'no-unassigned-vars': 'off',

    // Prevent accidental React imports in Solid codebases.
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'react',
            message: 'Do not import from react in a Solid project.',
          },
          {
            name: 'react-dom',
            message: 'Do not import from react-dom in a Solid project.',
          },
        ],
      },
    ],

    // Core Solid reactivity correctness.
    // `solid/reactivity` is kept as warn because plain helpers with a parameter named `props` can trigger false positives.
    'solid/reactivity': 'warn',
    'solid/no-destructure': 'error',
    'solid/components-return-once': 'error',
    'solid/no-react-deps': 'error',
    'solid/no-unassigned-vars': 'error',

    // Solid 2.0 rules (omits `prefer-show`, `prefer-classlist`, and `"use server"` rules).
    'solid/removed-api': 'error',
    'solid/no-single-arg-create-effect': 'error',
    'solid/no-write-in-pure-computation': 'error',
    'solid/no-store-mutation-outside-setter': 'error',
    'solid/no-accessor-as-prop': 'error',
    'solid/no-unused-signal': 'error',
    'solid/prefer-onSettled-for-side-effects': 'error',
    'solid/no-module-scope-reactive-primitive': 'error',

    // Solid JSX and DOM attribute safety.
    'solid/no-react-specific-props': 'error',
    'solid/style-prop': 'error',
    'solid/event-handlers': 'error',
    'solid/imports': 'error',
    'solid/no-unknown-namespaces': 'error',
    'solid/validate-jsx-nesting': 'error',
    'solid/prefer-structured-class': 'error',
    'solid/jsx-no-duplicate-props': 'error',
    'solid/jsx-no-script-url': 'error',
    'solid/no-innerhtml': 'error',
  },
}

// oxlint-disable-next-line import/no-default-export -- subpath preset ergonomics
export default solid
