export interface SourcePosition {
  line: number
  column: number
}

export interface SourceLocation {
  start: SourcePosition
  end: SourcePosition
}

export interface AstComment {
  type: 'Line' | 'Block'
  value: string
  loc?: SourceLocation
  range?: [number, number]
}

export interface AstNode {
  type: string
  parent?: AstNode | null
  loc?: SourceLocation
  range?: [number, number]
  name?: string
  id?: AstNode | null
  init?: AstNode | null
  body?: AstNode | AstNode[] | null
  declaration?: AstNode | null
  declarations?: AstNode[]
  specifiers?: AstNode[]
  exported?: AstNode | null
  imported?: AstNode | null
  local?: AstNode | null
  source?: AstNode | null
  params?: AstNode[]
  callee?: AstNode | null
  arguments?: AstNode[]
  object?: AstNode | null
  property?: AstNode | null
  expression?: AstNode | null
  left?: AstNode | null
  right?: AstNode | null
  value?: unknown
  key?: AstNode | null
}

export interface SourceCode {
  getAllComments(): AstComment[]
}

export interface ReportDescriptor {
  node?: AstNode
  loc?: SourceLocation
  message: string
}

export interface RuleContext {
  filename: string
  options: readonly unknown[]
  sourceCode: SourceCode
  report(descriptor: ReportDescriptor): void
}

export interface RuleVisitor {
  before?(): boolean | void
  Program?(node: AstNode): void
  FunctionDeclaration?(node: AstNode): void
  TSDeclareFunction?(node: AstNode): void
  FunctionExpression?(node: AstNode): void
  ArrowFunctionExpression?(node: AstNode): void
}

export interface LintRule {
  meta: {
    type: 'problem' | 'suggestion' | 'layout'
    docs?: {
      description: string
    }
    schema?: readonly unknown[]
  }
  createOnce?(context: RuleContext): RuleVisitor
  create?(context: RuleContext): RuleVisitor
}

export interface LintPlugin {
  meta: {
    name: string
    version: string
  }
  rules: Record<string, LintRule>
}
