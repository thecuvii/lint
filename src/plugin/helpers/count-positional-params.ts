import type { AstNode } from '../ast-types.ts'

// Counts positional parameters, excluding TypeScript's `this` annotation and variadic `...rest`.
export function countPositionalParams(params: readonly AstNode[] | undefined): number {
  if (!params || params.length === 0) return 0

  let count = 0
  for (const param of params) {
    if (param.type === 'RestElement') continue
    if (param.type === 'Identifier' && param.name === 'this') continue
    count += 1
  }
  return count
}
