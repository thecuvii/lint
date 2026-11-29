import type { AstNode } from '../ast-types.ts'
import { getWrapperName } from './get-wrapper-name.ts'

export interface CallbackContext {
  isInlineCallback: boolean
  wrapperName: string | null
}

const TRANSPARENT_WRAPPERS = new Set([
  'ParenthesizedExpression',
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'TSTypeAssertion',
])

const INLINE_CONTAINER_TYPES = new Set([
  'Property',
  'ObjectExpression',
  'ArrayExpression',
  'SpreadElement',
])

// Skips functions passed as call/constructor arguments (`.reduce`, `.map`, `cache(...)`, `memo(...)`,
// including aliased wrappers and callbacks inside inline options objects) because the callee owns
// the callback signature.
export function inspectCallbackContext(node: AstNode): CallbackContext {
  let current = node
  while (current.parent && TRANSPARENT_WRAPPERS.has(current.parent.type)) {
    current = current.parent
  }

  const parent = current.parent
  if (!parent) return { isInlineCallback: false, wrapperName: null }

  if (
    (parent.type === 'CallExpression' || parent.type === 'NewExpression') &&
    parent.callee !== current
  ) {
    return {
      isInlineCallback: true,
      wrapperName: getWrapperName(parent.callee),
    }
  }

  if (parent.type === 'JSXExpressionContainer') {
    return { isInlineCallback: true, wrapperName: null }
  }

  const isPropertyValue = parent.type === 'Property' && parent.value === current
  if (!isPropertyValue && parent.type !== 'ArrayExpression') {
    return { isInlineCallback: false, wrapperName: null }
  }

  let ancestor: AstNode | null | undefined = parent
  while (ancestor) {
    const next: AstNode | null | undefined = ancestor.parent
    if (!next) break
    if (
      (next.type === 'CallExpression' || next.type === 'NewExpression') &&
      next.callee !== ancestor
    ) {
      return { isInlineCallback: true, wrapperName: null }
    }
    if (next.type === 'JSXExpressionContainer') {
      return { isInlineCallback: true, wrapperName: null }
    }
    if (INLINE_CONTAINER_TYPES.has(next.type) || TRANSPARENT_WRAPPERS.has(next.type)) {
      ancestor = next
      continue
    }
    break
  }

  return { isInlineCallback: false, wrapperName: null }
}
