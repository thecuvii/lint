# `@thecuvii/lint`

Opinionated Oxlint + Oxfmt presets, lightweight syntax-only AST rules, and agent guidance for TypeScript, React, Solid 2.0, and Next.js repositories.

Requires **Node.js `>=22.18.0`**.

## Install

- **Vite+ projects** (Oxlint and Oxfmt come bundled with `vite-plus`):
  ```bash
  pnpm add -D @thecuvii/lint
  ```
- **Standalone Oxlint + Oxfmt projects**:
  ```bash
  pnpm add -D @thecuvii/lint oxlint oxfmt
  ```

## Quickstart (`init`)

```bash
pnpm exec cuvii-lint init
```

Reads `package.json` and `tsconfig.json`, detects Vite+ vs standalone Oxlint/Oxfmt and installed frameworks (`react`, `next`, `solid-js` 2.x, `vitest`, `playwright`, `~/*` alias), writes config files (skipping existing files unless `--force` is passed) or prints a `vite.config.ts` snippet, and updates the managed `@thecuvii/lint` section in `AGENTS.md`.

## Usage

### Vite+ (`vite.config.ts`)

```ts
import { defineConfig } from 'vite-plus'
import { createVitePlusConfig } from '@thecuvii/lint/vite-plus'
import solid from '@thecuvii/lint/solid'
import vitest from '@thecuvii/lint/vitest'

export default defineConfig({
  ...createVitePlusConfig({
    extends: [solid, vitest],
    staged: true,
  }),
})
```

### Standalone (`oxlint.config.ts` + `oxfmt.config.ts`)

Always wrap standalone configs with `createOxlintConfig(...)` so root-only Oxlint fields (`env`, `ignorePatterns`, `settings`) are hoisted from extended layers:

```ts
import { createOxlintConfig } from '@thecuvii/lint'
import react from '@thecuvii/lint/react'
import next from '@thecuvii/lint/next'

export default createOxlintConfig({
  extends: [react, next],
})
```

```ts
import { defineConfig } from 'oxfmt'
import fmt from '@thecuvii/lint/fmt'

export default defineConfig({
  ...fmt,
})
```

## Subpath Exports

- `@thecuvii/lint` — `createOxlintConfig`, `createVitePlusConfig`, `mergeOxlintLayers`, and all layer exports
- `@thecuvii/lint/core` — native correctness, TypeScript honesty (`no-explicit-any`, `consistent-type-assertions: never`, inline `consistent-type-imports`, `ban-ts-comment`), curated `unicorn/*`, `cuvii/*` JS plugin, shared ignore list, route & test overrides
- `@thecuvii/lint/react` — Hooks, native React Compiler rules, `jsx-a11y`, `useEffect` warn
- `@thecuvii/lint/solid` — `eslint-plugin-solid` v2 (`reactivity: warn`, rest `error`), `jsx-a11y`, bans accidental `react` imports (Solid 2.x only)
- `@thecuvii/lint/next` — Next.js core-web-vitals rules + App Router export exceptions
- `@thecuvii/lint/imports` — optional `import/no-relative-parent-imports` (no `../`)
- `@thecuvii/lint/vitest` — Vitest correctness rules scoped to test files
- `@thecuvii/lint/playwright` — Playwright E2E test relaxations
- `@thecuvii/lint/fmt` — Oxfmt config (`singleQuote: true`, `semi: false`, `printWidth: 100`, `trailingComma: 'all'`)
- `@thecuvii/lint/vite-plus` — `createVitePlusConfig` helper
- `@thecuvii/lint/plugin` — standalone `cuvii` JS plugin
