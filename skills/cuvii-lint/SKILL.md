---
name: cuvii-lint
description: 'Code standards, Oxlint + Oxfmt presets, and custom AST rules provided by @cuvii/lint. Use when setting up linting/formatting with @cuvii/lint, resolving lint failures cleanly without escape hatches, or writing TypeScript/React/Solid/Next.js code in a repo that uses @cuvii/lint.'
---

# @cuvii/lint

Opinionated Oxlint + Oxfmt preset with layered framework configs and lightweight syntax-only custom rules (`cuvii/*`). Requires Node.js `>=22.18.0`.

## Quick Setup

- **Vite+ repos**: `pnpm add -D @cuvii/lint && pnpm exec cuvii-lint init`, then spread `createVitePlusConfig({ extends: [...] })` into `vite.config.ts` and verify with `vp check` / `vp fmt`.
- **Standalone repos**: `pnpm add -D @cuvii/lint oxlint oxfmt && pnpm exec cuvii-lint init` (uses `createOxlintConfig(...)` so root `env`, `ignorePatterns`, and `settings` are preserved; existing config files are skipped unless `--force` is passed).

## Core Conventions (Always Active)

1. **One top-level function per file (`cuvii/one-function-per-file`)**: extract secondary helpers into their own kebab-case modules instead of stacking helpers in one file. File-based route files (`app/page.tsx`, `app/route.ts`, `routes/**`), config files, and tests are exempt automatically.
2. **Kebab-case filenames aligned with exports (`unicorn/filename-case`, `cuvii/filename-matches-export`, `import/no-default-export`)**: name function/component modules after their primary exported symbol (`parse-oklch.ts` -> `export function parseOklch`). File-based routes and config files are exempt automatically.
3. **Options objects for >2 parameters (`cuvii/prefer-object-params`)**: named functions and TypeScript overloads with 3 or more positional parameters should accept a single options object. Functions passed directly as call arguments or as callbacks inside inline options objects (`.reduce`, `.map`, `cache(...)`, `memo(...)`, `forwardRef(...)`, `createController({ onEvent: (a, b, c) => ... })`, even when aliased) are skipped because the callee owns their signature. Do **not** wrap React `cache(a, b, c)` args into an object literal—`cache` compares arguments with `Object.is`.
4. **Honest types (`typescript/no-explicit-any`, `typescript/consistent-type-assertions`, `typescript/ban-ts-comment`)**: narrow with type guards, schema parsers, or `satisfies` instead of `as` or `any`. Never silence errors with `@ts-ignore`.
5. **Type imports (`typescript/consistent-type-imports`, `typescript/no-import-type-side-effects`)**: use inline `import { defineConfig, type Plugin }` for mixed imports and `import type { Plugin }` for type-only imports. Under `verbatimModuleSyntax`, if you rely on a module's initialization side effects, write an explicit `import './register.js'` alongside `import type`.
6. **English comments & justified disables (`cuvii/english-comments`, `cuvii/require-disable-reason` + `unicorn/no-abusive-eslint-disable`)**: write code comments in English (`cuvii/english-comments` checks for CJK scripts while allowing technical symbols like `—`, `→`, `π`, `Δ`). Every `oxlint-disable` must name the exact rule and explain why after `-- `:
   ```ts
   // oxlint-disable-next-line typescript/consistent-type-assertions -- runtime shape validated by Zod above
   ```
7. **Modern immutable JS & Web APIs (`unicorn/*`)**: prefer `.toSorted()` / `.toReversed()`, `node:` specifiers, `Response.json()`, `structuredClone()`, `Array.prototype.at()`, and early returns (`max-depth: 4`).
8. **Formatting (`@cuvii/lint/fmt`)**: single quotes, no semicolons, trailing commas, 100-column print width.

See [references/rules.md](./references/rules.md) for the full layer matrix and fix patterns.
