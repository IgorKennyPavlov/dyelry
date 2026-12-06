# Update Zustand and Immer

Status: Story

## User Value

Make storage completion easier to verify and preserve workout and profile state across mutations.

## Context

Zustand `5.1.0` makes rehydration awaitable and improves asynchronous migration handling. Immer 11 rewrites finalization and changes iteration defaults.

## Scope

- Evaluate exact eligible Zustand 5 and Immer 11 releases against current store middleware and mutation patterns. Keep separate verification for each update.

## Constraints and Acceptance Direction

- Hydration, profile switching, CRUD actions, and backup import/export preserve saved state. The store’s migration and retry tests pass.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
