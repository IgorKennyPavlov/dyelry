# Convert local rules and tests to TypeScript

Status: Story

## User Value

Type checking catches mistakes in local lint rules, test fixtures, and mocks before they reach the editor or test runner.

## Context

The local `no-re-exports` rule and its tests use JavaScript, as do the workout migration tests. Bun runs TypeScript tests natively. The rule also loads through the root ESLint config when a Node-based CLI or editor runs lint. [ESLint rule](../../../../eslint-rules/no-re-exports.js) · [Rule tests](../../../../eslint-rules/no-re-exports.test.js) · [Workout migration tests](../../../../tests/workout-migration.test.js)

## Scope

- Start after the lint and formatting scope includes the local rules and tests. Convert the local rule code and the rule and workout tests to TypeScript. Type the rule interfaces, fixtures, and mocks that need them.
- Load the converted rule through the existing JavaScript ESLint entry point and preserve test discovery and rule diagnostics.

## Acceptance Direction

- `bun run check` type-checks, lints, and checks formatting for the converted files. `bun test` still discovers all existing rule and workout test cases.
- The configured rule loads through the usual ESLint CLI under the supported Node runtime, with the same rule ID, severity, and reports.

## Story Documents

- [Implementation plan](plan/implementation.md)
