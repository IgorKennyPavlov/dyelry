# Convert local rules and tests to TypeScript

`bun run type-check` checks the React Native app and the local tooling in separate TypeScript programs. The tooling program extends the app compiler settings, includes the Babel, Metro, and ESLint configs alongside the local rules and tests, and loads the Bun and Node declarations used by the tests. The app program retains its Expo types and keeps those tooling declarations out of the app’s type environment. `bun run check` runs both programs before lint and formatting. [App configuration](../../../tsconfig.json) [Tooling configuration](../../../tsconfig.tooling.json) [Local check scope](2026-12-06-check-tooling-and-tests.md)

The TypeScript ESLint config imports the rules’ default exports through explicit `.ts` paths. The rule modules use erasable TypeScript syntax so the standard ESLint CLI can load them under Node 26 and Bun. Their IDs, severity, source scope, and reports follow the existing rule contracts. [ESLint configuration](../../../eslint.config.ts) [Re-export contract](2026-12-06-prefer-direct-imports.md) [Chained parent import contract](2026-12-06-colocate-components-and-alias-imports.md#import-paths)

`bun test` discovers both suites. `node --test eslint-rules/no-re-exports.test.ts` also runs the rule suite directly. The workout suite covers legacy and current backup round trips, profile isolation, and file recovery. [Re-export tests](../../../eslint-rules/no-re-exports.test.ts) [Workout migration tests](../../../tests/integration/workout-migration.test.ts)

## Verification

- `bun run check` passed with Bun 1.4.2 and Node 26.14.0. The app compiler options and 1,040-file graph matched the baseline. Disposable copies of both app programs rejected `Bun.version` in `src/` with TS2868. The tooling program listed all four converted files and rejected a deliberate type mismatch in independent review.
- All 89 Bun cases and 385 `expect` calls matched the baseline. All 37 re-export cases passed directly under Node and matched the baseline case names.
- The Node and Bun lint entry points passed. Independent review found identical baseline and converted CLI results for 15 probes covering valid syntax, rule reports, and scope.
