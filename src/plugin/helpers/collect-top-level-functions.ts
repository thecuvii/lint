import type { AstNode } from '../ast-types.ts'
import { unwrapFunctionExpression } from './unwrap-function-expression.ts'

export interface TopLevelFunction {
  name: string
  node: AstNode
  exported: boolean
}

// Collects every top-level function or component definition in a module body.
export function collectTopLevelFunctions(program: AstNode): TopLevelFunction[] {
  const statements = Array.isArray(program.body) ? program.body : []
  const found: TopLevelFunction[] = []

  const pushDeclarators = (declarations: AstNode[] | undefined, exported: boolean) => {
    for (const declarator of declarations ?? []) {
      if (!unwrapFunctionExpression(declarator.init)) continue
      found.push({
        name: declarator.id?.name ?? '<anonymous>',
        node: declarator,
        exported,
      })
    }
  }

  for (const statement of statements) {
    if (statement.type === 'FunctionDeclaration') {
      found.push({ name: statement.id?.name ?? '<anonymous>', node: statement, exported: false })
      continue
    }

    if (statement.type === 'VariableDeclaration') {
      pushDeclarators(statement.declarations, false)
      continue
    }

    if (statement.type === 'ExportNamedDeclaration' && statement.declaration) {
      const decl = statement.declaration
      if (decl.type === 'FunctionDeclaration') {
        found.push({ name: decl.id?.name ?? '<anonymous>', node: decl, exported: true })
      } else if (decl.type === 'VariableDeclaration') {
        pushDeclarators(decl.declarations, true)
      }
      continue
    }

    if (statement.type === 'ExportDefaultDeclaration' && statement.declaration) {
      const decl = statement.declaration
      if (decl.type === 'FunctionDeclaration') {
        found.push({ name: decl.id?.name ?? 'default', node: decl, exported: true })
      } else if (unwrapFunctionExpression(decl)) {
        found.push({ name: 'default', node: decl, exported: true })
      }
    }
  }

  return found
}
