# Upgrade the ESLint toolchain

Status: Story

## User Value

Keep linting supported and preserve DYELry’s approved rules during the upgrade.

## Context

ESLint 9 is end-of-life. ESLint 10 updates JSX reference tracking and config lookup. Newer Universe and React Hooks releases change the plugins and presets available to DYELry.

## Scope

- Upgrade ESLint, Universe, and the React Hooks plugin as a compatible set. Recheck the TypeScript parser and retain the intended rule scope and severity.

## Constraints and Acceptance Direction

- Existing rule checks continue to report the same findings and severities on representative TypeScript, TSX, JavaScript, and Expo route files. Changes to enabled rules are explained and approved.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
