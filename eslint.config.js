const { defineConfig } = require("eslint/config");
const universeNative = require("eslint-config-universe/flat/native");
const noChainedParentImports = require("./eslint-rules/no-chained-parent-imports");
const noReExports = require("./eslint-rules/no-re-exports");

// ESLint checks the name after removing the prefix. PascalCase alone accepts an empty name.
const startsWithLetter = { regex: "^\\p{L}", match: true };

module.exports = defineConfig([
  ...universeNative,
  {
    files: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"],
    rules: {
      eqeqeq: ["error", "always"],
      "no-useless-escape": "warn",
      "no-unused-expressions": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["error", { selector: "TSEnumDeclaration", message: "Use an as const catalog and a derived union." }],
      "@typescript-eslint/array-type": ["error", { default: "array" }],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: "interface", format: ["PascalCase"], prefix: ["I"], custom: startsWithLetter },
        { selector: "typeAlias", format: ["PascalCase"], prefix: ["T"], custom: startsWithLetter },
      ],
      "@typescript-eslint/no-unused-vars": "error",
    },
  },
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    plugins: {
      dyelry: {
        rules: {
          "no-chained-parent-imports": noChainedParentImports,
          "no-re-exports": noReExports,
        },
      },
    },
    rules: {
      "dyelry/no-chained-parent-imports": "error",
      "dyelry/no-re-exports": "error",
    },
  },
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    rules: {
      "max-lines": ["error", { max: 300, skipBlankLines: false, skipComments: false }],
    },
  },
  {
    ignores: ["**/*.json", "**/*.md", "**/*.lock"],
  },
]);
