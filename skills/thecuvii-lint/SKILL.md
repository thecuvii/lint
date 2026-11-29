---
name: thecuvii-lint
description: 'Code standards, Oxlint + Oxfmt presets, and custom AST rules provided by @thecuvii/lint. Use when setting up linting/formatting with @thecuvii/lint, resolving lint failures cleanly without escape hatches, or writing TypeScript/React/Solid/Next.js code in a repo that uses @thecuvii/lint.'
---

# @thecuvii/lint

Opinionated Oxlint + Oxfmt preset with layered framework configs and lightweight syntax-only custom rules (`cuvii/*`).

## Quick Setup

```bash
pnpm add -D @thecuvii/lint
pnpm exec cuvii-lint init
```

- **Vite+ repos**: spread `createVitePlusConfig({ extends: [...] })` into `vite.config.ts`, then run `vp check` / `vp fmt`.
- **Standalone Oxlint + Oxfmt repos**: `cuvii-lint init` generates `oxlint.config.ts`, `oxfmt.config.ts`, and updates the managed `AGENTS.md` block.

## Core Conventions (Always Active)

1. **One top-level function per file (`cuvii/one-function-per-file`)**: extract secondary helpers into their own kebab-case modules instead of stacking helpers in one file.
2. **Kebab-case filenames aligned with exports (`unicorn/filename-case`, `cuvii/filename-matches-export`, `import/no-default-export`)**: name files after their primary exported symbol (`parse-oklch.ts` -> `export function parseOklch`). File-based routes and config files are exempt automatically.
3. **Options objects for >2 parameters (`cuvii/prefer-object-params`)**: functions with 3 or more positional parameters should accept a single options object. Inline callbacks and shallow-compare wrappers (`cache`, `memo`, `forwardRef`, `useImperativeHandle`, `useSyncExternalStore`) are exempt. Do **not** wrap React `cache(a, b, c)` args into an object literal—`cache` compares arguments with `Object.is`.
4. **Honest types (`typescript/no-explicit-any`, `typescript/consistent-type-assertions`, `typescript/ban-ts-comment`)**: narrow with type guards, schema parsers, or `satisfies` instead of `as` or `any`. Never silence errors with `@ts-ignore`.
5. **Inline type specifiers (`typescript/consistent-type-imports`)**: write `import { defineConfig, type Plugin } from 'vite-plus'` for mixed imports and `import type { Plugin } from 'vite-plus'` for type-only imports.
6. **English comments & justified disables (`cuvii/english-comments`, `cuvii/require-disable-reason`)**: write code comments in English. When an exception is genuinely needed, name the exact rule and explain why after `-- `:
   ```ts
   // oxlint-disable-next-line typescript/consistent-type-assertions -- runtime shape validated by Zod above
   ```
7. **Modern immutable JS & Web APIs (`unicorn/*`)**: prefer `.toSorted()` / `.toReversed()`, `node:` specifiers, `Response.json()`, `structuredClone()`, `Array.prototype.at()`, and early returns (`max-depth: 4`).
8. **Formatting (`@thecuvii/lint/fmt`)**: single quotes, no semicolons, trailing commas, 100-column print width.

See [references/rules.md](./references/rules.md) for the full layer matrix and fix patterns.
