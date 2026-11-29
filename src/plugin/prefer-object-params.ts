import type { AstNode, LintRule, RuleContext } from './ast-types.ts'
import { countPositionalParams } from './helpers/count-positional-params.ts'
import { getFunctionName } from './helpers/get-function-name.ts'
import { inspectCallbackContext } from './helpers/inspect-callback-context.ts'
import {
  DEFAULT_IGNORE_WRAPPERS,
  DEFAULT_MAX_PARAMS,
  readPreferObjectParamsOptions,
} from './helpers/read-prefer-object-params-options.ts'

const TEST_OR_DECL_RE = /(?:\.d\.[cm]?ts|\.(?:test|spec)\.[cm]?[jt]sx?)$/

// Requires an options object when a named function takes more than 2 positional parameters,
// while skipping inline callbacks and shallow-comparison wrappers like React `cache` and `memo`.
export const preferObjectParamsRule: LintRule = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Prefer an options object when a function accepts more than 2 positional parameters.',
    },
    schema: [
      {
        type: 'object',
        additionalProperties: false,
        properties: {
          maxParams: { type: 'integer', minimum: 1 },
          ignoreWrappers: { type: 'array', items: { type: 'string' } },
          ignoreNames: { type: 'array', items: { type: 'string' } },
        },
      },
    ],
  },
  createOnce(context: RuleContext) {
    let maxParams = DEFAULT_MAX_PARAMS
    let ignoreWrappers = new Set(DEFAULT_IGNORE_WRAPPERS)
    let ignoreNames = new Set<string>()

    const check = (node: AstNode) => {
      const count = countPositionalParams(node.params)
      if (count <= maxParams) return

      const { isInlineCallback, wrapperName } = inspectCallbackContext(node)
      if (isInlineCallback) return
      if (wrapperName && ignoreWrappers.has(wrapperName)) return

      const name = getFunctionName(node)
      if (ignoreNames.has(name)) return

      context.report({
        node,
        message: `Function '${name}' takes ${count} positional parameters (max ${maxParams}). Accept an options object instead, or disable with a reason if positional arguments are required (e.g. shallow-compare caching).`,
      })
    }

    return {
      before() {
        if (TEST_OR_DECL_RE.test(context.filename.replaceAll('\\', '/'))) return false
        const parsed = readPreferObjectParamsOptions(context.options[0])
        maxParams = parsed.maxParams
        ignoreWrappers = parsed.ignoreWrappers
        ignoreNames = parsed.ignoreNames
      },
      FunctionDeclaration: check,
      TSDeclareFunction: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
    }
  },
}
