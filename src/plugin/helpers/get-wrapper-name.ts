import type { AstNode } from '../ast-types.ts'

const COMPONENT_WRAPPERS = new Set(['cache', 'memo', 'forwardRef', 'lazy'])

// Extracts the callee name from `memo(...)` or `React.memo(...)`.
export function getWrapperName(callee: AstNode | null | undefined): string | null {
  if (!callee) return null
  if (callee.type === 'Identifier' && typeof callee.name === 'string') {
    return callee.name
  }
  if (
    callee.type === 'MemberExpression' &&
    callee.property?.type === 'Identifier' &&
    typeof callee.property.name === 'string'
  ) {
    return callee.property.name
  }
  return null
}

export { COMPONENT_WRAPPERS }
