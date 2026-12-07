import { fixupConfigRules } from '@eslint/compat'
import type { ESLint, Linter } from 'eslint'
import { defineConfig } from 'eslint/config'
import { createRequire } from 'node:module'

import filenameKebabCase from './eslint-rules/filename-kebab-case.ts'
import noChainedParentImports from './eslint-rules/no-chained-parent-imports.ts'
import noReExports from './eslint-rules/no-re-exports.ts'
import preferAttempt from './eslint-rules/prefer-attempt.ts'

const require = createRequire(import.meta.url)
const universeNative: Linter.Config[] = require('eslint-config-universe/flat/native')

// Keep the two Hooks rules that DYELry used before Universe added the React Compiler preset.
const nativeConfig = universeNative.map((config) => {
  if (!config.rules) {
    return config
  }

  const rules = Object.fromEntries(
    Object.entries(config.rules).filter(
      ([rule]) => !rule.startsWith('react-hooks/') || rule === 'react-hooks/rules-of-hooks' || rule === 'react-hooks/exhaustive-deps',
    ),
  )
  return { ...config, rules }
})

// ESLint checks the name after removing the prefix. PascalCase alone accepts an empty name.
const startsWithLetter = { regex: '^\\p{L}', match: true }
const noEnum = { selector: 'TSEnumDeclaration', message: 'Use an as const catalog and a derived union.' }
const sourceSyntaxRestrictions = [
  'error',
  noEnum,
  { selector: 'ForStatement', message: 'Use functional iteration instead of for.' },
  { selector: 'ForInStatement', message: 'Use functional iteration instead of for...in.' },
  { selector: 'ForOfStatement', message: 'Use functional iteration instead of for...of or for await...of.' },
] satisfies Linter.RuleEntry

export default defineConfig([
  // Universe’s React plugin still calls the rule context API removed in ESLint 10.
  ...fixupConfigRules(nativeConfig),
  {
    files: ['tailwind.config.ts', 'eslint-rules/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
    },
  },
  {
    rules: {
      'import/no-named-as-default': 'warn',
      'no-shadow-restricted-names': ['warn', { reportGlobalThis: false }],
      'prettier/prettier': 'warn',
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      eqeqeq: ['error', 'always'],
      'no-useless-escape': 'warn',
      'no-unused-expressions': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      'no-restricted-syntax': ['error', noEnum],
      '@typescript-eslint/array-type': ['error', { default: 'array' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'interface', format: ['PascalCase'], prefix: ['I'], custom: startsWithLetter },
        { selector: 'typeAlias', format: ['PascalCase'], prefix: ['T'], custom: startsWithLetter },
      ],
      '@typescript-eslint/no-unused-vars': 'error',
    },
  },
  {
    files: ['src/**/*.{cts,mts}'],
    languageOptions: {
      // Use the same TypeScript parser as the native preset for these additional source extensions.
      parser: nativeConfig.find((config) => config.files?.includes('**/*.ts') && config.languageOptions?.parser)?.languageOptions?.parser,
    },
  },
  {
    files: ['src/**/*.{js,jsx,cjs,mjs,ts,tsx,cts,mts}'],
    plugins: {
      // The rule utilities still use ESLint 8 context types.
      dyelry: {
        rules: {
          'filename-kebab-case': filenameKebabCase,
          'no-chained-parent-imports': noChainedParentImports,
          'no-re-exports': noReExports,
          'prefer-attempt': preferAttempt,
        },
      } as unknown as ESLint.Plugin,
    },
    rules: {
      'dyelry/filename-kebab-case': 'error',
      'no-restricted-syntax': sourceSyntaxRestrictions,
    },
  },
  {
    files: ['src/**/*.{ts,tsx,cts,mts}'],
    rules: {
      'no-restricted-syntax': [
        ...sourceSyntaxRestrictions,
        {
          selector: 'TSTypeLiteral:not(TSTypeAliasDeclaration > TSTypeLiteral)',
          message: 'Declare this object shape as a named interface or type alias.',
        },
      ],
    },
  },
  {
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    rules: {
      'dyelry/no-chained-parent-imports': 'error',
      'dyelry/no-re-exports': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        jsDocParsingMode: 'none',
      },
    },
    rules: {
      'dyelry/prefer-attempt': 'error',
      'max-lines': ['error', { max: 300, skipBlankLines: false, skipComments: false }],
    },
  },
  {
    ignores: ['**/*.json', '**/*.md', '**/*.lock'],
  },
])
