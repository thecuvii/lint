import type { AstNode } from '../ast-types.ts'

// Collects all named value export identifiers (functions, variables, classes) in a module.
export function collectExportedNames(program: AstNode): string[] {
  const statements = Array.isArray(program.body) ? program.body : []
  const names: string[] = []

  for (const statement of statements) {
    if (statement.type !== 'ExportNamedDeclaration') continue

    const decl = statement.declaration
    if (decl?.type === 'FunctionDeclaration' || decl?.type === 'ClassDeclaration') {
      if (decl.id?.name) names.push(decl.id.name)
      continue
    }

    if (decl?.type === 'VariableDeclaration') {
      for (const declarator of decl.declarations ?? []) {
        if (declarator.id?.name) names.push(declarator.id.name)
      }
      continue
    }

    for (const specifier of statement.specifiers ?? []) {
      if (specifier.exported?.name) names.push(specifier.exported.name)
    }
  }

  return names
}
