# Require explicit type-only imports

Status: Story

## User Value

Developers can see which imports are erased and which load a module at runtime.

## Context

The rule dry run identified 34 fixable findings in 26 files.

## Goal

Use explicit TypeScript type imports with runtime dependencies preserved.

## Scope

- Enable `@typescript-eslint/consistent-type-imports` for TypeScript source and fix existing findings.
- Preserve imports needed for components, values, or module side effects.

## Constraints and Acceptance Direction

- The rule reports implicit type-only imports as an error and `bun run check` passes.
- The import diff is limited to the type-only cleanup. Direct-import refactors have a separate commit.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
