# `@cuvii/lint`

Opinionated Oxlint + Oxfmt presets, lightweight syntax-only AST rules, and agent guidance for TypeScript, React, Solid 2.0, and Next.js repositories.

Requires **Node.js `>=22.18.0`**.

## Install

- **Vite+ projects** (Oxlint and Oxfmt come bundled with `vite-plus`):
  ```bash
  pnpm add -D @cuvii/lint
  ```
- **Standalone Oxlint + Oxfmt projects**:
  ```bash
  pnpm add -D @cuvii/lint oxlint oxfmt
  ```

## Quickstart (`init`)

```bash
pnpm exec cuvii-lint init
```

Reads root and workspace `package.json` files (including `pnpm-workspace.yaml` catalogs) plus `tsconfig.json`, detects Vite+ vs standalone Oxlint/Oxfmt and installed frameworks (`react`, `next`, `solid-js` 2.x, `vitest`, `playwright`, `~/*` alias), writes config files (skipping existing files unless `--force` is passed) or prints a `vite.config.ts` snippet, and updates the managed `@cuvii/lint` section in `AGENTS.md`.

## Usage

### Vite+ (`vite.config.ts`)

```ts
import { defineConfig } from 'vite-plus'
import { createVitePlusConfig } from '@cuvii/lint/vite-plus'
import solid from '@cuvii/lint/solid'
import vitest from '@cuvii/lint/vitest'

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
import { createOxlintConfig } from '@cuvii/lint'
import react from '@cuvii/lint/react'
import next from '@cuvii/lint/next'

export default createOxlintConfig({
  extends: [react, next],
})
```

```ts
import { defineConfig } from 'oxfmt'
import fmt from '@cuvii/lint/fmt'

export default defineConfig({
  ...fmt,
})
```

## Subpath Exports

- `@cuvii/lint` — `createOxlintConfig`, `createVitePlusConfig`, `mergeOxlintLayers`, and all layer exports
- `@cuvii/lint/core` — native correctness, TypeScript honesty (`no-explicit-any`, `consistent-type-assertions: never`, inline `consistent-type-imports`, `ban-ts-comment`), curated `unicorn/*`, `cuvii/*` JS plugin, shared ignore list, route & test overrides
- `@cuvii/lint/react` — Hooks, native React Compiler rules, `jsx-a11y`, `useEffect` warn
- `@cuvii/lint/solid` — `eslint-plugin-solid` v2 (`reactivity: warn`, rest `error`), `jsx-a11y`, bans accidental `react` imports (Solid 2.x only)
- `@cuvii/lint/next` — Next.js core-web-vitals rules + App Router export exceptions
- `@cuvii/lint/imports` — optional `import/no-relative-parent-imports` (no `../`)
- `@cuvii/lint/vitest` — Vitest correctness rules scoped to test files
- `@cuvii/lint/playwright` — Playwright E2E test relaxations
- `@cuvii/lint/fmt` — Oxfmt config (`singleQuote: true`, `semi: false`, `printWidth: 100`, `trailingComma: 'all'`)
- `@cuvii/lint/vite-plus` — `createVitePlusConfig` helper
- `@cuvii/lint/plugin` — standalone `cuvii` JS plugin
