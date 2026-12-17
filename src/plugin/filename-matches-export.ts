import { basename } from 'node:path'
import type { AstNode, LintRule, RuleContext } from './ast-types.ts'
import { collectExportedNames } from './helpers/collect-exported-names.ts'
import { collectTopLevelFunctions } from './helpers/collect-top-level-functions.ts'
import { isIgnoredFile } from './helpers/is-ignored-file.ts'
import { isRouteFile } from './helpers/is-route-file.ts'
import { toKebabCase } from './helpers/to-kebab-case.ts'

// Ensures a module's kebab-case filename aligns with one of its exported symbols (function, context, etc.).
export const filenameMatchesExportRule: LintRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require the kebab-case filename to match an exported symbol of the module.',
    },
    schema: [],
  },
  createOnce(context: RuleContext) {
    return {
      before() {
        if (isIgnoredFile(context.filename) || isRouteFile(context.filename)) {
          return false
        }
      },
      Program(program: AstNode) {
        const exportedFunctions = collectTopLevelFunctions(program).filter(
          (fn) => fn.exported && fn.name !== 'default' && fn.name !== '<anonymous>',
        )
        if (exportedFunctions.length === 0) return

        const file = basename(context.filename.replaceAll('\\', '/'))
        const stem = file.replace(/\.[cm]?[jt]sx?$/, '').replace(/^[-_]+/, '')
        if (!stem) return

        // Compare without hyphens so acronyms and digits (`getYouTubeId`, `bakeFullBleed3D`) accept
        // either natural split, and include named default-exported functions.
        const compactStem = stem.replaceAll('-', '').toLowerCase()
        const allExports = [
          ...collectExportedNames(program),
          ...exportedFunctions.map((fn) => fn.name),
        ]
        const hasMatch = allExports.some(
          (name) => name.replaceAll('_', '').toLowerCase() === compactStem,
        )
        if (hasMatch) return

        const primary = exportedFunctions[0]
        if (!primary) return
        const expected = toKebabCase(primary.name)
        context.report({
          node: primary.node,
          message: `Filename '${file}' does not match exported function '${primary.name}'. Rename the file to '${expected}' or align the export name.`,
        })
      },
    }
  },
}
