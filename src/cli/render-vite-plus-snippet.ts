import type { DetectedProject } from './detect-project.ts'

// Renders the Vite+ `vite.config.ts` integration snippet for projects using `vite-plus`.
export function renderVitePlusSnippet(project: DetectedProject): string {
  const imports = [
    "import { createVitePlusConfig } from '@thecuvii/lint/vite-plus'",
    ...project.layers.map((layer) => `import ${layer} from '@thecuvii/lint/${layer}'`),
  ]

  const extendsLine =
    project.layers.length > 0 ? `  extends: [${project.layers.join(', ')}],\n` : ''

  return `${imports.join('\n')}

// Spread into defineConfig({ ... }):
const preset = createVitePlusConfig({
${extendsLine}  staged: true,
})
`
}
