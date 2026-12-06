# Prefer imports from defining modules

Status: Story

## User Value

Developers can trace dependencies to their defining files and see what a module loads.

## Context

The earlier inventory found re-exports in 16 files across components, stores and shared code.

## Goal

Make internal module dependencies clear and enforce the agreed re-export policy.

## Scope

- Update consumers of internal barrel files to import from the defining modules. Remove re-export files after the last consumer is updated.
- Enforce or document the agreed boundary for re-exports and preserve Expo Router’s file-based routing.

## Constraints and Acceptance Direction

- Direct imports resolve on Metro and TypeScript. Existing i18n registration and store initialization still run.
- Removed barrels have no remaining references. Any permitted re-export boundary is documented.
- Expo Router entry points keep their original paths.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
