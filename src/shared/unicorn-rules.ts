import type { DummyRuleMap } from 'oxlint'

// Curated native oxlint unicorn rules.
// Intentionally excluded:
// - `unicorn/consistent-function-scoping`: conflicts with `cuvii/one-function-per-file` by pushing small local helpers to module top level.
// - `unicorn/no-null`: fights DOM, JSON, and React `return null` conventions.
// - `unicorn/no-array-reduce`, `unicorn/no-array-for-each`, `unicorn/no-array-callback-reference`: overly dogmatic.
// - `unicorn/no-negated-condition`, `unicorn/prefer-ternary`: hurts early-return clarity.
// - `unicorn/no-object-as-default-parameter`: conflicts with default options objects.
// - `unicorn/prefer-global-this`: forces `globalThis.matchMedia` / `globalThis.addEventListener` over `window.*` in frontend code.
// - `unicorn/explicit-length-check`, `unicorn/catch-error-name`, `unicorn/switch-case-braces`, `unicorn/prefer-query-selector`: stylistic noise.
// - `unicorn/no-useless-undefined`: autofix turns `return undefined` / `() => undefined` into `return` / `() => {}`, breaking strict TS return types (`Promise<T | undefined>`).
// - `unicorn/prefer-spread`: autofix converts `Array.from(str)` to `[...str]`, conflicting with type-aware `typescript/no-misused-spread`.
// - `unicorn/number-literal-case`: conflicts with Oxfmt, which lowercases hex digits (`0xff`).
// - `unicorn/throw-new-error`: autofix corrupts class factory `extends` calls such as Effect `Schema.TaggedError<E>()(...)`.
export const curatedUnicornRules: DummyRuleMap = {
  // Naming and module cleanliness.
  'unicorn/filename-case': ['error', { case: 'kebabCase' }],
  'unicorn/no-empty-file': 'error',
  'unicorn/no-abusive-eslint-disable': 'error',
  'unicorn/no-static-only-class': 'error',
  'unicorn/no-nested-ternary': 'error',
  'unicorn/no-lonely-if': 'error',
  'unicorn/no-unreadable-array-destructuring': 'error',
  'unicorn/no-unreadable-iife': 'error',
  'unicorn/no-await-expression-member': 'error',

  // Immutable array operations and modern collection/array methods.
  'unicorn/no-array-reverse': 'error',
  'unicorn/no-array-sort': 'error',
  'unicorn/no-array-fill-with-reference-type': 'error',
  'unicorn/prefer-array-find': 'error',
  'unicorn/prefer-array-flat': 'error',
  'unicorn/prefer-array-flat-map': 'error',
  'unicorn/prefer-array-index-of': 'error',
  'unicorn/prefer-array-some': 'error',
  'unicorn/prefer-at': 'error',
  'unicorn/prefer-includes': 'error',
  'unicorn/prefer-negative-index': 'error',
  'unicorn/prefer-object-from-entries': 'error',
  'unicorn/prefer-set-has': 'error',
  'unicorn/prefer-set-size': 'error',

  // Modern Node, Web, Fetch/Workers, DOM, and String/Number APIs.
  'unicorn/prefer-node-protocol': 'error',
  'unicorn/prefer-response-static-json': 'error',
  'unicorn/prefer-structured-clone': 'error',
  'unicorn/prefer-blob-reading-methods': 'error',
  'unicorn/prefer-add-event-listener': 'error',
  'unicorn/prefer-modern-dom-apis': 'error',
  'unicorn/prefer-dom-node-append': 'error',
  'unicorn/prefer-dom-node-remove': 'error',
  'unicorn/prefer-dom-node-text-content': 'error',
  'unicorn/prefer-keyboard-event-key': 'error',
  'unicorn/prefer-string-replace-all': 'error',
  'unicorn/prefer-string-slice': 'error',
  'unicorn/prefer-string-starts-ends-with': 'error',
  'unicorn/prefer-string-trim-start-end': 'error',
  'unicorn/prefer-regexp-test': 'error',
  'unicorn/prefer-date-now': 'error',
  'unicorn/prefer-math-min-max': 'error',
  'unicorn/prefer-math-trunc': 'error',
  'unicorn/prefer-number-properties': 'error',

  // Correctness, error hygiene, and removing redundant constructs.
  'unicorn/error-message': 'error',
  'unicorn/prefer-type-error': 'error',
  'unicorn/prefer-optional-catch-binding': 'error',
  'unicorn/prefer-default-parameters': 'error',
  'unicorn/prefer-export-from': 'error',
  'unicorn/prefer-logical-operator-over-ternary': 'error',
  'unicorn/consistent-date-clone': 'error',
  'unicorn/consistent-existence-index-check': 'error',
  'unicorn/explicit-timer-delay': 'error',
  'unicorn/new-for-builtins': 'error',
  'unicorn/no-accessor-recursion': 'error',
  'unicorn/no-instanceof-builtins': 'error',
  'unicorn/no-negation-in-equality-check': 'error',
  'unicorn/no-new-buffer': 'error',
  'unicorn/no-typeof-undefined': 'error',
  'unicorn/no-useless-collection-argument': 'error',
  'unicorn/no-useless-iterator-to-array': 'error',
  'unicorn/no-useless-promise-resolve-reject': 'error',
  'unicorn/no-useless-switch-case': 'error',
  'unicorn/no-unnecessary-array-flat-depth': 'error',
  'unicorn/no-unnecessary-array-splice-count': 'error',
  'unicorn/no-unnecessary-slice-end': 'error',
  'unicorn/no-length-as-slice-end': 'error',
  'unicorn/no-zero-fractions': 'error',
  'unicorn/numeric-separators-style': 'error',
  'unicorn/require-array-join-separator': 'error',
  'unicorn/require-number-to-fixed-digits-argument': 'error',
  'unicorn/require-post-message-target-origin': 'error',
  'unicorn/text-encoding-identifier-case': 'error',
}
