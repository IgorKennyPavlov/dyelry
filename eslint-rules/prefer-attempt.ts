import { ASTUtils, ESLintUtils } from '@typescript-eslint/utils'
import type { TSESLint } from '@typescript-eslint/utils'
import type { Type } from 'typescript'

export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      tryStatement: 'Use attempt or attemptAsync to handle errors.',
      promiseCatch: 'Use attemptAsync to handle Promise rejections.',
    },
  },
  create(context) {
    const { sourceCode } = context
    const services = ESLintUtils.getParserServices(context)
    const { program } = services
    const checker = program.getTypeChecker()

    const isPromise = (type: Type): boolean => {
      if (type.isUnionOrIntersection()) return type.types.some(isPromise)

      const symbol = type.getSymbol()
      if (
        symbol?.getName() === 'Promise' &&
        symbol.declarations?.some((declaration) => program.isSourceFileDefaultLibrary(declaration.getSourceFile()))
      ) {
        return true
      }
      return type.getBaseTypes()?.some(isPromise) ?? false
    }

    return {
      TryStatement(node) {
        context.report({ node, messageId: 'tryStatement' })
      },
      CallExpression(node) {
        const { callee } = node
        if (callee.type !== 'MemberExpression') return
        const name = ASTUtils.getPropertyName(callee, callee.computed ? sourceCode.getScope(callee) : undefined)
        if (name !== 'catch') return

        const type = services.getTypeAtLocation(callee.object)
        if (isPromise(checker.getBaseConstraintOfType(type) ?? type)) {
          context.report({ node, messageId: 'promiseCatch' })
        }
      },
    }
  },
} satisfies TSESLint.RuleModule<'tryStatement' | 'promiseCatch'>
