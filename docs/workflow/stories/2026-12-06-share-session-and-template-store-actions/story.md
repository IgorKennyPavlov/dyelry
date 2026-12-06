# Share session and template store actions

Status: Story

## User Value

Fixes to workout editing apply consistently to sessions and templates.

## Context

The session and template stores define the same ten actions for adding, editing, deleting, and clearing workout data. They already use the same persistence wrapper. [Session store](../../../../src/store/persistent-store/sessions-store.ts) · [Template store](../../../../src/store/persistent-store/templates-store.ts)

## Scope

- Use one typed implementation of the workout, exercise, and set actions for both stores.
- Keep the session and template hooks, their state properties, the action signatures, and their file keys. Preserve the versioned backup format and profile-specific persistence.

## Acceptance Direction

- Both editors perform the same operations through their existing store hooks. Each mutation affects its own collection and profile.
- Both stores preserve existing behavior for optional exercise and set arrays, missing IDs, and clear operations. Saved data still loads after restart and round-trips through ImpEx.

## Story Documents

- [Implementation plan](plan/implementation.md)
