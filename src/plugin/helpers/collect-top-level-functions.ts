import type { AstNode } from '../ast-types.ts'
import { COMPONENT_WRAPPERS } from './get-wrapper-name.ts'
import { unwrapFunctionExpression } from './unwrap-function-expression.ts'

export interface TopLevelFunction {
  name: string
  node: AstNode
  exported: boolean
}

// Collects every top-level function or component definition in a module body,
// resolving aliased HOC wrappers (`import { memo as m }`) and deferred `export { fn }`.
export function collectTopLevelFunctions(program: AstNode): TopLevelFunction[] {
  const statements = Array.isArray(program.body) ? program.body : []
  const aliasedWrappers = new Set<string>()
  const deferredExportLocals = new Set<string>()

  for (const statement of statements) {
    if (statement.type === 'ImportDeclaration') {
      for (const spec of statement.specifiers ?? []) {
        if (spec.type !== 'ImportSpecifier') continue
        const importedName = spec.imported?.name
        const localName = spec.local?.name
        if (importedName && localName && COMPONENT_WRAPPERS.has(importedName)) {
          aliasedWrappers.add(localName)
        }
      }
      continue
    }

    if (
      statement.type === 'ExportNamedDeclaration' &&
      !statement.declaration &&
      !statement.source
    ) {
      for (const spec of statement.specifiers ?? []) {
        if (spec.local?.name) deferredExportLocals.add(spec.local.name)
      }
    }
  }

  const found: TopLevelFunction[] = []

  const pushDeclarators = (declarations: AstNode[] | undefined, exported: boolean) => {
    for (const declarator of declarations ?? []) {
      if (!unwrapFunctionExpression(declarator.init, aliasedWrappers)) continue
      const name = declarator.id?.name ?? '<anonymous>'
      found.push({
        name,
        node: declarator,
        exported: exported || deferredExportLocals.has(name),
      })
    }
  }

  for (const statement of statements) {
    if (statement.type === 'FunctionDeclaration') {
      const name = statement.id?.name ?? '<anonymous>'
      found.push({
        name,
        node: statement,
        exported: deferredExportLocals.has(name),
      })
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
      } else if (unwrapFunctionExpression(decl, aliasedWrappers)) {
        found.push({ name: 'default', node: decl, exported: true })
      }
    }
  }

  return found
}
