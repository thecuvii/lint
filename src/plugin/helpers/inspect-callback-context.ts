import type { AstNode } from '../ast-types.ts'
import { getWrapperName } from './get-wrapper-name.ts'

export interface CallbackContext {
  isInlineCallback: boolean
  wrapperName: string | null
}

// Distinguishes inline callbacks (`.map`, `.reduce`, `.sort`, event listeners) from named wrapped definitions (`const fn = cache(...)`).
export function inspectCallbackContext(node: AstNode): CallbackContext {
  const parent = node.parent
  if (!parent) return { isInlineCallback: false, wrapperName: null }

  if (parent.type === 'CallExpression' || parent.type === 'NewExpression') {
    const grandParent = parent.parent
    const isNamedDefinition =
      grandParent?.type === 'VariableDeclarator' ||
      grandParent?.type === 'ExportDefaultDeclaration' ||
      grandParent?.type === 'PropertyDefinition' ||
      grandParent?.type === 'Property'

    const wrapperName = getWrapperName(parent.callee)
    if (isNamedDefinition) {
      return { isInlineCallback: false, wrapperName }
    }
    return { isInlineCallback: true, wrapperName }
  }

  if (parent.type === 'JSXExpressionContainer') {
    return { isInlineCallback: true, wrapperName: null }
  }

  return { isInlineCallback: false, wrapperName: null }
}
