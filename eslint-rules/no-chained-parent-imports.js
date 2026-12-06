module.exports = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: {
      chainedParents: "Use the @/ alias for imports that start with ../../.",
    },
  },
  create(context) {
    const checkPath = (node) => {
      const path =
        node?.type === "TemplateLiteral" && node.expressions.length === 0
          ? node.quasis[0].value.cooked
          : node?.value;

      if (typeof path === "string" && path.startsWith("../../")) {
        context.report({ node, messageId: "chainedParents" });
      }
    };

    return {
      ImportDeclaration: (node) => checkPath(node.source),
      ImportExpression: (node) => checkPath(node.source),
      TSImportType: (node) => checkPath(node.source),
      TSExternalModuleReference: (node) => checkPath(node.expression),
      "CallExpression[callee.type='Identifier'][callee.name='require']": (node) => checkPath(node.arguments[0]),
    };
  },
};
