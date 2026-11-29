import type { DetectedProject } from './detect-project.ts'

// Renders a standalone `oxlint.config.ts` using `createOxlintConfig` so root `env`,
// `ignorePatterns`, and framework `settings` are hoisted automatically.
export function renderOxlintConfig(project: DetectedProject): string {
  const imports = [
    "import { createOxlintConfig } from '@thecuvii/lint'",
    ...project.layers.map((layer) => `import ${layer} from '@thecuvii/lint/${layer}'`),
  ]

  const bodyLines: string[] = []
  if (project.hasTypeAware) {
    bodyLines.push('  options: {', '    typeAware: true,', '  },')
  }
  if (project.layers.length > 0) {
    bodyLines.push(`  extends: [${project.layers.join(', ')}],`)
  }

  const body = bodyLines.length > 0 ? `\n${bodyLines.join('\n')}\n` : ''
  return `${imports.join('\n')}

export default createOxlintConfig({${body}})
`
}
