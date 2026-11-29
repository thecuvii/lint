import type { AstNode } from '../ast-types.ts'

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
])

export function isFunctionNode(node: AstNode | null | undefined): boolean {
  return Boolean(node && FUNCTION_TYPES.has(node.type))
}
