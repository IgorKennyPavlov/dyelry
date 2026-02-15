const { defineConfig } = require("eslint/config");
const universeNative = require("eslint-config-universe/flat/native");

module.exports = defineConfig([
  ...universeNative,
  {
    files: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"],
    rules: {
      "no-useless-escape": "warn",
      "no-unused-expressions": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  {
    ignores: ["**/*.json", "**/*.md", "**/*.lock"],
  },
]);
