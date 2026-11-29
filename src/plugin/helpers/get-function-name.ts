import type { AstNode } from '../ast-types.ts'

// Infers a readable display name for a function declaration, variable-assigned function, or method.
export function getFunctionName(node: AstNode): string {
  if (node.id?.name) return node.id.name

  const parent = node.parent
  if (parent?.type === 'VariableDeclarator' && parent.id?.name) {
    return parent.id.name
  }
  if ((parent?.type === 'MethodDefinition' || parent?.type === 'Property') && parent.key?.name) {
    return parent.key.name
  }
  if (
    parent?.type === 'CallExpression' &&
    parent.parent?.type === 'VariableDeclarator' &&
    parent.parent.id?.name
  ) {
    return parent.parent.id.name
  }

  return '<anonymous>'
}
