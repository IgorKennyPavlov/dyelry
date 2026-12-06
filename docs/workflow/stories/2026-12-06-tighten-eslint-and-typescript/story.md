# Tighten ESLint and TypeScript checks

Status: Story

## User Value

Contributors get earlier feedback on accidental coercion, unused declarations and oversized source files.

## Context

The rule dry run found no violations for strict equality, array shorthand, ESLint unused-variable errors or the proposed 300-line limit. TypeScript’s unused checks found a single unused parameter in the session JSON reviver.

## Goal

Enable the proven checks on top of the existing Expo-compatible preset.

## Scope

- Enable `eqeqeq` with `always`, `@typescript-eslint/array-type` with `array`, TypeScript-aware unused-variable errors, and a 300-line cap for `src` TypeScript files. Count blank lines and comments toward the limit.
- Enable `noUnusedLocals` and `noUnusedParameters` in [tsconfig.json](../../../../tsconfig.json). Address the reviver parameter without changing date serialization.

## Constraints and Acceptance Direction

- The local rules extend the Universe native preset and `bun run check` passes.
- The rules report violations at the documented severity and apply to the intended source files.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
