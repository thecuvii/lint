import type { DetectedProject } from './detect-project.ts'

// Renders a standalone `oxlint.config.ts` tailored to the detected layers.
export function renderOxlintConfig(project: DetectedProject): string {
  const imports = [
    "import { defineConfig } from 'oxlint'",
    "import core from '@thecuvii/lint/core'",
    ...project.layers.map((layer) => `import ${layer} from '@thecuvii/lint/${layer}'`),
  ]

  const extendsList = ['core', ...project.layers].join(', ')
  const optionsBlock = project.hasTypeAware
    ? ['  options: {', '    typeAware: true,', '  },'].join('\n') + '\n'
    : ''

  return `${imports.join('\n')}

export default defineConfig({
${optionsBlock}  env: core.env,
  extends: [${extendsList}],
})
`
}
