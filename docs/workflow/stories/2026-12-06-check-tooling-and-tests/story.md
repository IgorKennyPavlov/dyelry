# Include tooling and tests in lint and formatting checks

Status: Story

## User Value

The standard checks catch problems in root configs, local ESLint rules, and tests before contributors commit.

## Context

`bun run lint` targets `src/`, and the formatting commands target TypeScript and TSX under `src/`. The initial ESLint pass on eight code files outside `src/` surfaced formatting warnings and two missing Node globals. [Package scripts](../../../../package.json) · [ESLint configuration](../../../../eslint.config.js)

## Scope

- Extend `lint` and `fix`, and extend `format:check` and `format`, to cover `eslint.config.js`, `babel.config.js`, `metro.config.js`, `tailwind.config.ts`, `nativewind-env.d.ts`, and rule and test files under `eslint-rules/` and `tests/`. [Chained parent import rule contract](../../specs/2026-12-06-colocate-components-and-alias-imports.md#import-paths)
- Keep the existing app checks. Apply Node and CommonJS settings to the tooling files that run in that environment. Fix the existing diagnostics in the newly covered files.

## Acceptance Direction

- `bun run check` checks the listed configs, local rules, and tests alongside the existing app scope and leaves files untouched. The paired fix commands cover the same inputs as their check commands.
- App, tooling, and test behavior is preserved. Lint and formatting target app source, tracked root configs and declarations, local rules, and tests.

## Story Documents

- [Implementation plan](plan/implementation.md)
