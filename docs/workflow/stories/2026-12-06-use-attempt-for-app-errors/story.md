# Use `attempt` helpers for app errors

Status: Story

## User Value

Fallible app operations use a consistent result shape, so maintainers can see how each failure is handled and verify that storage recovery still works.

## Context

Storage, hydration, and backup handling catch exceptions for different reasons. Workout file installation can attempt a restore after failure. The storage migration changes those same paths, so this story starts after the persistent-storage migration is merged and verified. [File replacement](../../../../src/store/persistent-store/workout-files.ts) · [Hydration](../../../../src/global/hooks/use-hydrated.ts)

## Scope

- Add explicitly imported `attempt` and `attemptAsync` helpers for synchronous failures and asynchronous operations. Return a typed success value or the original error.
- Adopt the helpers in authored app TypeScript and enforce the convention with a `prefer-attempt` ESLint error. Allow narrow, documented exceptions for the helpers and native exception handling needed for cleanup or recovery.

## Acceptance Direction

- Existing alerts, error propagation, file replacement, and recovery behavior are preserved. A failed operation still follows its existing recovery path.
- ESLint flags native try statements and promise `.catch()` in covered app code. Calls such as Zod’s `.catch()` retain their schema behavior and pass lint.

## Story Documents

- [Implementation plan](plan/implementation.md)
