import type { TSESLint, TSESTree } from '@typescript-eslint/utils'

export default {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      chainedParents: 'Use the @/ alias for imports that start with ../../.',
    },
  },
  create(context) {
    const checkPath = (node?: TSESTree.Node) => {
      if (!node) return
      const literal = 'value' in node ? node.value : undefined
      const path = node.type === 'TemplateLiteral' && node.expressions.length === 0 ? node.quasis[0].value.cooked : literal

      if (typeof path === 'string' && path.startsWith('../../')) {
        context.report({ node, messageId: 'chainedParents' })
      }
    }

    return {
      ImportDeclaration: (node) => checkPath(node.source),
      ImportExpression: (node) => checkPath(node.source),
      TSImportType: (node) => checkPath(node.source),
      TSExternalModuleReference: (node) => checkPath(node.expression),
      "CallExpression[callee.type='Identifier'][callee.name='require']": (node: TSESTree.CallExpression) => checkPath(node.arguments[0]),
    }
  },
} satisfies TSESLint.RuleModule<'chainedParents'>
