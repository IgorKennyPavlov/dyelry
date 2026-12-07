# Include tooling and tests in lint and formatting checks

The standard checks cover the app, designated root configs and declaration file, and `.js` and `.ts` files under `eslint-rules/` and `tests/`. Each check and fix pair uses the same input paths. The extension globs cover rule and test files in nested folders and keep them in scope when they move from JavaScript to TypeScript. Prettier uses the shared root settings for all checked files. [Local check scope](2026-12-06-unify-local-checks.md) [Package scripts](../../../package.json) [Prettier configuration](../../../.prettierrc.json)

Babel and Expo Metro load their root TypeScript configs on the pinned Node version. ESLint loads its TypeScript config on Node through the pinned `jiti` dependency, so the CLI and editor integrations can use the default config lookup. ESLint checks the root TypeScript configs, rules, and tests. The Tailwind config and JavaScript under `eslint-rules/` use CommonJS parsing. The app retains its existing rule settings and source scopes. [ESLint configuration](../../../eslint.config.ts)

`bun run check` runs type checking, lint, and formatting in order without writing files. It stops at the first failing stage and exits with a nonzero status. [Local command reference](../../../README.md#development-workflow)

## Verification

- ESLint and Prettier each covered 83 app files and nine tracked tooling and test files. ESLint reported zero diagnostics. Effective app ESLint settings matched the base for representative JS, JSX, TS, TSX, and web TSX files. Independent review also passed 15 app rule probes.
- Disposable copies confirmed the check and fix input lists with nested JavaScript and TypeScript probes. A TypeScript test with an `eqeqeq` violation stopped `bun run check` at lint. A JavaScript rule with a formatting deviation stopped it at Prettier. File contents and modification times stayed intact in both cases. Each direct fix command corrected the formatting deviation, and Prettier wrote to exactly the files its check flagged.
- All 89 Bun tests passed, and the 37 ESLint rule tests also passed under Node. Expo SDK 58 introspected Android and iOS native configuration. Babel, Metro, and Tailwind loaded their configs, and an offline Expo export produced the Android Hermes bundle.
