# Prefer functional iteration

Status: Story

## User Value

Collection code expresses whether it transforms, filters, searches, or aggregates data. ESLint applies that convention consistently.

## Context

DYELry currently has 23 `for...of` statements under `src/`. They cover both ordinary collection operations and control flow in workout validation, JSON parsing, and file recovery. ESLint currently allows all forms of `for`. [ESLint configuration](../../../../eslint.config.js) · [Workout validation](../../../../src/store/persistent-store/workout-json.ts) · [File recovery](../../../../src/store/persistent-store/store-files.ts)

## Scope

- Ban `for`, `for...in`, and `for...of`, including `for await...of`, in authored JavaScript and TypeScript under `src/`, with no exceptions.
- Replace all covered loops with functional iteration. Preserve validation order, the point at which failures stop iteration, file operation order, and weekly totals.

## Acceptance Direction

- The normal lint command reports each covered form of `for` as an error throughout `src/`. The migrated source passes without rule suppressions.
- Workout validation, storage recovery, profile switching, and weekly stats produce the same results after the migration.

## Story Documents

- [Implementation plan](plan/implementation.md)
