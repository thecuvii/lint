# @cuvii/lint Rule Reference

## Layers

| Subpath                  | Purpose                                                                                                                                            | When to enable                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `@cuvii/lint`            | `createOxlintConfig`, `createVitePlusConfig`, `mergeOxlintLayers`, plus all layer exports                                                          | Standalone & Vite+ entrypoints                         |
| `@cuvii/lint/core`       | Built-in correctness, TypeScript honesty, curated `unicorn/*`, `cuvii/*` JS plugin, shared ignores, route & test overrides                         | Every project                                          |
| `@cuvii/lint/react`      | Hooks, native React Compiler rules (`purity`, `immutability`, `set-state-in-effect`, `no-deriving-state-in-effects`), `jsx-a11y`, `useEffect` warn | React projects                                         |
| `@cuvii/lint/solid`      | `eslint-plugin-solid` v2 (`reactivity: warn`, rest `error`), `jsx-a11y`, bans accidental `react` imports                                           | Solid 2.x projects (never stack globally with `react`) |
| `@cuvii/lint/next`       | Next.js core-web-vitals rules + App Router `only-export-components` allowlist                                                                      | Next.js (extend after `react`)                         |
| `@cuvii/lint/imports`    | `import/no-relative-parent-imports` (no `../`)                                                                                                     | Projects standardized on `~/` or `@/` aliases          |
| `@cuvii/lint/vitest`     | Vitest correctness rules scoped to `*.test.*` / `*.spec.*`                                                                                         | Vitest / `vp test` repos                               |
| `@cuvii/lint/playwright` | Relaxes production module constraints under `e2e/` / `playwright/`                                                                                 | Playwright E2E repos                                   |
| `@cuvii/lint/fmt`        | Shared Oxfmt config (`singleQuote: true`, `semi: false`, `printWidth: 100`, `trailingComma: 'all'`)                                                | Every project                                          |
| `@cuvii/lint/vite-plus`  | `createVitePlusConfig()` helper for `vite.config.ts`                                                                                               | Vite+ repos                                            |

## Custom `cuvii/*` Rules & Fix Patterns

### `cuvii/one-function-per-file`

- **Why**: Keeps modules scannable, diffs surgical, and prevents sprawling `utils.ts` dumps.
- **How to fix**: Move each extra top-level helper into its own kebab-case file named after the function.
- **Skipped automatically**: `index.*`, file-based routes (`routes/**`, `pages/**`, Next App Router `page.tsx`/`route.ts`/etc.), `*.test.*`, `*.spec.*`, `*.stories.*`, `*.config.*`, `*.styles.*`, `*.d.ts`.

### `cuvii/prefer-object-params`

- **Why**: More than 2 positional arguments invite silent argument-order mistakes at call sites.
- **Checks**: Named functions, exported arrow/function expressions, class/object methods, and TypeScript function overload declarations (`TSDeclareFunction`).
- **How to fix**: Combine parameters into a typed options object (`function createClient({ url, token, timeoutMs }: CreateClientOptions)`).
- **Exempt automatically**:
  - Functions passed as arguments to calls/constructors, including callbacks inside inline options objects passed to calls (`.map`, `.reduce`, `.sort`, event listeners, `createController({ onEvent: (a, b, c) => ... })`, `cache(...)`, `memo(...)`, `forwardRef(...)`, including aliased imports like `import { cache as wrap }`)
  - JSX inline handlers
  - Variadic `...rest` parameters and TypeScript `this` parameters
  - Test files and `.d.ts` files
- **Rare positional exceptions** (e.g. `clamp(value, min, max)`): keep positional args and add `// oxlint-disable-next-line cuvii/prefer-object-params -- math tuple signature`.

### `cuvii/english-comments`

- **Why**: Keeps comments consistent across codebases and AI sessions.
- **Coverage**: Flags CJK scripts (Han, Hiragana, Katakana, Hangul) while permitting technical symbols (`—`, `→`, `×`, `π`, `Δ`, `≤`, `≥`) and accented Latin characters. Does not attempt language detection on non-CJK European scripts.

### `cuvii/require-disable-reason`

- **Why**: Prevents silent lint suppression. Every `oxlint-disable*` or `eslint-disable*` comment must specify the rule name(s) and explain why after `-- `.
- **Pairing**: Designed to run alongside `unicorn/no-abusive-eslint-disable` in `core`, which also blocks file-top blanket `/* eslint-disable */` directives.

### `cuvii/filename-matches-export`

- **Why**: Aligns file search with symbol search (`parse-oklch.ts` exports `parseOklch`, including `const fn = () => ...; export { fn }`).
- **Scope**: Runs on modules that export at least one function/component; also accepts any matching exported constant (such as `EmptyStateContext` in `empty-state-context.ts`). Pure constant/type-only modules are not flagged.
- **Skipped automatically**: `index.*`, route files, `*.config.*`, `*.styles.*`, tests.
