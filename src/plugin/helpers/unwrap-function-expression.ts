import type { AstNode } from '../ast-types.ts'
import { COMPONENT_WRAPPERS, getWrapperName } from './get-wrapper-name.ts'
import { isFunctionNode } from './is-function-node.ts'

// Unwraps top-level function initializers, including `memo(() => ...)` / `cache(() => ...)`.
export function unwrapFunctionExpression(node: AstNode | null | undefined): AstNode | null {
  if (!node) return null
  if (isFunctionNode(node)) return node

  if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression') {
    return unwrapFunctionExpression(node.expression)
  }

  if (node.type === 'CallExpression') {
    const wrapper = getWrapperName(node.callee)
    if (!wrapper || !COMPONENT_WRAPPERS.has(wrapper)) return null
    const firstArg = node.arguments?.[0]
    return unwrapFunctionExpression(firstArg)
  }

  return null
}
