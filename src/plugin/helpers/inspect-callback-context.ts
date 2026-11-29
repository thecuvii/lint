import type { AstNode } from '../ast-types.ts'
import { getWrapperName } from './get-wrapper-name.ts'

export interface CallbackContext {
  isInlineCallback: boolean
  wrapperName: string | null
}

// Skips functions passed as call/constructor arguments (`.reduce`, `.map`, `cache(...)`, `memo(...)`,
// including aliased wrappers like `import { cache as wrap }`) because the callee owns the signature.
export function inspectCallbackContext(node: AstNode): CallbackContext {
  const parent = node.parent
  if (!parent) return { isInlineCallback: false, wrapperName: null }

  if (parent.type === 'CallExpression' || parent.type === 'NewExpression') {
    return {
      isInlineCallback: true,
      wrapperName: getWrapperName(parent.callee),
    }
  }

  if (parent.type === 'JSXExpressionContainer') {
    return { isInlineCallback: true, wrapperName: null }
  }

  return { isInlineCallback: false, wrapperName: null }
}
