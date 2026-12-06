const transparentExpressions = new Set([
  "ChainExpression",
  "TSAsExpression",
  "TSInstantiationExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "TSTypeAssertion",
]);

module.exports = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      reExport: "Import this dependency directly from its defining module.",
    },
  },
  create(context) {
    const { sourceCode } = context;
    const report = (node) => context.report({ node, messageId: "reExport" });

    const getImportDefinition = (node) => {
      if (node.type !== "Identifier") return undefined;

      const reference = sourceCode.getScope(node).references.find(({ identifier }) => identifier === node);
      return reference?.resolved?.defs.find(({ type }) => type === "ImportBinding")?.node;
    };

    const isImportedReference = (node, seen = new Set()) => {
      while (transparentExpressions.has(node.type)) node = node.expression;

      if (node.type === "TSExternalModuleReference") return true;
      if (node.type === "TSQualifiedName") return isImportedReference(node.left, seen);
      if (node.type === "MemberExpression") return isImportedReference(node.object, seen);

      const definition = getImportDefinition(node);
      if (!definition || seen.has(definition)) return false;
      if (definition.type !== "TSImportEqualsDeclaration") return true;

      // A TypeScript import alias can refer to a local namespace or to another import.
      seen.add(definition);
      return isImportedReference(definition.moduleReference, seen);
    };

    const checkReference = (node, reference) => {
      if (isImportedReference(reference)) report(node);
    };

    return {
      ExportAllDeclaration: report,
      ExportNamedDeclaration(node) {
        if (node.source) {
          report(node);
          return;
        }

        if (node.declaration?.type === "TSImportEqualsDeclaration") {
          checkReference(node, node.declaration.moduleReference);
        }
        for (const specifier of node.specifiers) {
          checkReference(specifier, specifier.local);
        }
      },
      ExportDefaultDeclaration(node) {
        checkReference(node, node.declaration);
      },
      TSExportAssignment(node) {
        checkReference(node, node.expression);
      },
    };
  },
};
