import type { AstNode, LintRule, RuleContext } from './ast-types.ts'
import { parseDisableDirective } from './helpers/parse-disable-directive.ts'

const MIN_REASON_LENGTH = 3

// Requires every oxlint/eslint disable directive to name the rule(s) and document why after `-- `.
export const requireDisableReasonRule: LintRule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Require a rule name and `-- <reason>` explanation on every lint disable comment.',
    },
    schema: [],
  },
  createOnce(context: RuleContext) {
    return {
      Program(_program: AstNode) {
        for (const comment of context.sourceCode.getAllComments()) {
          const parsed = parseDisableDirective(comment.value)
          if (!parsed) continue

          if (!parsed.rules) {
            context.report({
              loc: comment.loc,
              message: `Name the specific rule(s) in '${parsed.tool}-disable' instead of a blanket disable.`,
            })
            continue
          }

          if (parsed.reason.length < MIN_REASON_LENGTH) {
            context.report({
              loc: comment.loc,
              message: `Add a reason after '-- ' explaining why '${parsed.rules}' is disabled here.`,
            })
          }
        }
      },
    }
  },
}
