# Navigate exercises and sets in a workout

## Implementation

1. Adapt [workout detail](../../../../../src/features/workouts/session.tsx) and [exercise rows](../../../../../src/features/workouts/exercises/exercise-list-item.tsx). Keep duration and applicable kg/min for Sessions, planned counts for Templates and separate row and pencil targets. Filter by title without mutating workout order.
2. Keep [exercise creation and editing](../../../../../src/features/workouts/exercises/exercise-editor.tsx) structured. Use [title suggestions](../../../../../src/global/hooks/use-all-session-data.ts), preserve the delete guard, open the new exercise after creation and return to the workout after update. A rename only edits its own entry.
3. In [exercise detail](../../../../../src/features/workouts/exercises/exercise.tsx) and [set rows](../../../../../src/features/workouts/exercises/set-list-item.tsx), derive original numbers and rest from the full workout before filtering by set number or status. Use the existing effort roles. Show running rest only when appropriate. Let long lists scroll clear of the main action.
4. Route a new Session set to the idle timer, a planned or running row to its timer by ID and a finished row to its details. Preserve the existing guard against adding another set while one is unfinished. Template sets go directly to details. Leave timer and editor internals to their own stories.

## Verification

- Walk through a blank Session, a Template and a copied workout with repeated titles and out-of-order starts. Check Add, pencil, cancel, delete confirmation and failed writes. Verify Back and tab changes preserve the right parent.
- Use at least 12 exercises and 12 sets with filtered-out neighbors, both tracking modes and missing effort. Verify set numbers, rest across exercises, side and effort labels, timer resume and access to the last row.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
