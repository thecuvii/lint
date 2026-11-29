import type { AstNode, LintRule, RuleContext } from './ast-types.ts'
import { collectTopLevelFunctions } from './helpers/collect-top-level-functions.ts'
import { isIgnoredFile } from './helpers/is-ignored-file.ts'

// Enforces one top-level function or component definition per module for clean navigation and diffs.
export const oneFunctionPerFileRule: LintRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Allow at most one top-level function or component definition per file.',
    },
    schema: [],
  },
  createOnce(context: RuleContext) {
    return {
      before() {
        return isIgnoredFile(context.filename) ? false : undefined
      },
      Program(program: AstNode) {
        const functions = collectTopLevelFunctions(program)
        if (functions.length <= 1) return

        const primary = functions[0]
        for (const extra of functions.slice(1)) {
          context.report({
            node: extra.node,
            message: `Keep one top-level function per file: '${extra.name}' shares this file with '${primary?.name ?? 'another function'}'. Extract it into its own kebab-case module.`,
          })
        }
      },
    }
  },
}
