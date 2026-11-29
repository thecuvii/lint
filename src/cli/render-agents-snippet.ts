import type { DetectedProject } from './detect-project.ts'

export const AGENTS_START_MARKER = '<!-- @thecuvii/lint:start -->'
export const AGENTS_END_MARKER = '<!-- @thecuvii/lint:end -->'

// Renders the concise AGENTS.md rules block synced to the project's active @thecuvii/lint layers.
export function renderAgentsSnippet(project: DetectedProject): string {
  const active = ['core', ...project.layers].join(', ')
  const checkCmd =
    project.mode === 'vite-plus' ? 'vp check' : 'pnpm exec oxlint && pnpm exec oxfmt --check'
  const lines = [
    AGENTS_START_MARKER,
    '## Code Standards (`@thecuvii/lint`)',
    '',
    `Active layers: \`${active}\`. Verify with \`${checkCmd}\`.`,
    '',
    '- **Files & modules**: kebab-case filenames, named exports (no `export default` outside routes/configs), one top-level function per file (`cuvii/one-function-per-file`), filename aligned with primary export, no circular imports.',
    '- **Function signatures**: accept an options object when a named function needs more than 2 positional parameters (`cuvii/prefer-object-params`); inline callbacks and shallow-compare wrappers (`cache`, `memo`, `forwardRef`) are exempt.',
    '- **Types**: no `any`, no `as` assertions, no `@ts-ignore` / `@ts-nocheck`. Use inline type specifiers (`import { type Foo }`) when mixing values and types, and `import type` for pure type imports.',
    '- **Comments & disables**: write comments in English (`cuvii/english-comments`). Every `oxlint-disable` must name the exact rule and explain why after `-- ` (`cuvii/require-disable-reason`).',
    '- **Formatting**: single quotes, no semicolons, trailing commas, 100-column width (`@thecuvii/lint/fmt`).',
  ]

  if (project.layers.includes('imports')) {
    lines.push(
      '- **Imports**: use the root path alias (`~/`) for cross-directory imports instead of `../`.',
    )
  }
  if (project.layers.includes('react')) {
    lines.push(
      '- **React**: follow Hooks & React Compiler rules; prefer derived state and event handlers over `useEffect`.',
    )
  }
  if (project.layers.includes('solid')) {
    lines.push(
      '- **Solid 2.0**: never destructure props, keep computations pure, avoid module-scope reactive primitives in SSR/prerendered code, never import from `react`.',
    )
  }
  if (project.layers.includes('next')) {
    lines.push(
      '- **Next.js**: follow core-web-vitals lint rules; keep App Router special exports (`metadata`, `generateMetadata`, etc.) alongside route components.',
    )
  }

  lines.push(AGENTS_END_MARKER)
  return lines.join('\n')
}
