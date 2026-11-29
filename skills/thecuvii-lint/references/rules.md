# @thecuvii/lint Rule Reference

## Layers

| Subpath                     | Purpose                                                                                                                                            | When to enable                                |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `@thecuvii/lint/core`       | Built-in correctness, TypeScript honesty, curated `unicorn/*`, `cuvii/*` JS plugin, shared ignores, route & test overrides                         | Every project                                 |
| `@thecuvii/lint/react`      | Hooks, native React Compiler rules (`purity`, `immutability`, `set-state-in-effect`, `no-deriving-state-in-effects`), `jsx-a11y`, `useEffect` warn | React projects                                |
| `@thecuvii/lint/solid`      | `eslint-plugin-solid` v2 (`reactivity: warn`, rest `error`), `jsx-a11y`, bans accidental `react` imports                                           | Solid 2.0 projects                            |
| `@thecuvii/lint/next`       | Next.js core-web-vitals rules + App Router `only-export-components` allowlist                                                                      | Next.js (extend after `react`)                |
| `@thecuvii/lint/imports`    | `import/no-relative-parent-imports` (no `../`)                                                                                                     | Projects standardized on `~/` or `@/` aliases |
| `@thecuvii/lint/vitest`     | Vitest correctness rules scoped to `*.test.*` / `*.spec.*`                                                                                         | Vitest / `vp test` repos                      |
| `@thecuvii/lint/playwright` | Relaxes production module constraints under `e2e/` / `playwright/`                                                                                 | Playwright E2E repos                          |
| `@thecuvii/lint/fmt`        | Shared Oxfmt config (`singleQuote: true`, `semi: false`, `printWidth: 100`, `trailingComma: 'all'`)                                                | Every project                                 |
| `@thecuvii/lint/vite-plus`  | `createVitePlusConfig()` helper for `vite.config.ts`                                                                                               | Vite+ repos                                   |

## Custom `cuvii/*` Rules & Fix Patterns

### `cuvii/one-function-per-file`

- **Why**: Keeps modules scannable, diffs surgical, and prevents sprawling `utils.ts` dumps.
- **How to fix**: Move each extra top-level helper into its own kebab-case file named after the function.
- **Skipped automatically**: `index.*`, `*.test.*`, `*.spec.*`, `*.stories.*`, `*.config.*`, `*.styles.*`, `*.d.ts`.

### `cuvii/prefer-object-params`

- **Why**: More than 2 positional arguments invite silent argument-order mistakes at call sites.
- **How to fix**: Combine parameters into a typed options object (`function createClient({ url, token, timeoutMs }: CreateClientOptions)`).
- **Exempt automatically**:
  - Inline callbacks (`.map`, `.reduce`, `.sort`, event listeners, JSX handlers)
  - Variadic `...rest` parameters and TypeScript `this` parameters
  - Shallow-compare or fixed-signature wrappers: `cache`, `memo`, `forwardRef`, `useImperativeHandle`, `useSyncExternalStore`, `useCallback`, `createEffect`, `createMemo`
  - Test files and `.d.ts` files
- **Rare positional exceptions** (e.g. `clamp(value, min, max)`): keep positional args and add `// oxlint-disable-next-line cuvii/prefer-object-params -- math tuple signature`.

### `cuvii/english-comments`

- **Why**: Keeps comments consistent across codebases and AI sessions.
- **Allows**: Technical symbols (`—`, `→`, `×`, `π`, `Δ`, `≤`, `≥`) and accented Latin characters; flags CJK scripts.

### `cuvii/require-disable-reason`

- **Why**: Prevents silent lint suppression. Every `oxlint-disable*` or `eslint-disable*` comment must specify the rule name(s) and explain why after `-- `.

### `cuvii/filename-matches-export`

- **Why**: Aligns file search with symbol search (`parse-oklch.ts` exports `parseOklch`).
- **Skipped automatically**: `index.*`, route files (`routes/`, `pages/`, Next App Router `page.tsx`/`layout.tsx`/etc.), `*.config.*`, `*.styles.*`, tests.
