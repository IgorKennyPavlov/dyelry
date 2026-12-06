# Keep editors open when workout writes fail

## Implementation

- Expose a typed result on the mutation actions that drive navigation. Distinguish a successful write or valid unchanged edit from a rejected action, such as a failed file write or an unavailable target. Preserve the persistence wrapper’s write-before-publish order and existing retry and recovery behavior. [Store persistence](../../../../../src/store/persistent-store/create-workout-store.ts)
- Check the outcome before closing editors, moving to a new record, switching tabs after a copy, or changing timer state. Show the user one failure message and keep the draft available. For actions that navigate after success, use `replace` for newly created detail or the timer-to-set-editor transition and `dismissTo` for a known list or parent. [Session editor](../../../../../src/features/workouts/session-editor.tsx) · [Exercise editor](../../../../../src/features/workouts/exercises/exercise-editor.tsx) · [Timer](../../../../../src/features/workouts/session/timer.tsx) · [Exercise Data editor](../../../../../src/features/exercise-data/exercise-data-editor.tsx)

## Verification

- Run `bun run check` and `bun test`. Simulate a rejected write and verify the caller sees failure and the live state is preserved. Verify a retry, a successful mutation, and an unchanged edit produce the expected outcomes.
- On Android with disposable data, exercise create, edit, delete, and copy routes in Sessions and Templates, Exercise Data save, and timer Start and Stop. Check that a failed save keeps the draft and a failed Stop stays on the timer.
