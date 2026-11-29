import type { AstNode, LintRule, RuleContext } from './ast-types.ts'
import { hasCjkScript } from './helpers/has-cjk-script.ts'

// Keeps source comments in English across codebases while allowing technical symbols (`—`, `→`, `π`).
export const englishCommentsRule: LintRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require code comments to be written in English.',
    },
    schema: [],
  },
  createOnce(context: RuleContext) {
    return {
      Program(_program: AstNode) {
        for (const comment of context.sourceCode.getAllComments()) {
          if (!hasCjkScript(comment.value)) continue
          context.report({
            loc: comment.loc,
            message: 'Write source code comments in English.',
          })
        }
      },
    }
  },
}
