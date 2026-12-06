# Convert local rules and tests to TypeScript

Status: Story

## User Value

Type checking catches mistakes in local lint rules, test fixtures, and mocks before they reach the editor or test runner.

## Context

The local ESLint rules, re-export rule tests, and workout migration tests use JavaScript. Bun runs TypeScript tests natively. The rules also load through the root ESLint config when a Node-based CLI or editor runs lint. [Re-export rule contract](../../specs/2026-12-06-prefer-direct-imports.md) · [Chained parent import rule contract](../../specs/2026-12-06-colocate-components-and-alias-imports.md#import-paths) · [Workout migration tests](../../../../tests/workout-migration.test.js)

## Scope

- Start after the lint and formatting scope includes the local rules and tests. Convert the local rule code and the rule and workout tests to TypeScript. Type the rule interfaces, fixtures, and mocks that need them.
- Load the converted rules through the existing JavaScript ESLint entry point and preserve test discovery and rule diagnostics.

## Acceptance Direction

- `bun run check` type-checks, lints, and checks formatting for the converted files. `bun test` still discovers all existing rule and workout test cases.
- The configured rules load through the usual ESLint CLI under the supported Node runtime with the same rule IDs, severity, and reports.

## Story Documents

- [Implementation plan](plan/implementation.md)
