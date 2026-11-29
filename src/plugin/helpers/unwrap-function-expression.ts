import type { AstNode } from '../ast-types.ts'
import { COMPONENT_WRAPPERS, getWrapperName } from './get-wrapper-name.ts'
import { isFunctionNode } from './is-function-node.ts'

// Unwraps top-level function initializers, including `memo(() => ...)` / `cache(() => ...)`
// and locally aliased imports such as `import { memo as m } from 'react'`.
export function unwrapFunctionExpression(
  node: AstNode | null | undefined,
  extraWrappers?: ReadonlySet<string>,
): AstNode | null {
  if (!node) return null
  if (isFunctionNode(node)) return node

  if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression') {
    return unwrapFunctionExpression(node.expression, extraWrappers)
  }

  if (node.type === 'CallExpression') {
    const wrapper = getWrapperName(node.callee)
    if (!wrapper) return null
    if (!COMPONENT_WRAPPERS.has(wrapper) && !extraWrappers?.has(wrapper)) return null
    const firstArg = node.arguments?.[0]
    return unwrapFunctionExpression(firstArg, extraWrappers)
  }

  return null
}
