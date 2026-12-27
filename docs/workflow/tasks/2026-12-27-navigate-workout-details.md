# Navigate exercises and sets in a workout

I want to work on one thing at a time. I open a workout to choose an exercise, then that exercise to see its sets. I can follow a plan or decide what to do as I go.

## Direction

- Keep Session or Template, exercise and set as separate levels on a phone. Use a compact header and Back to the parent. Omit the previous-exercise strip and automatic switching.
- Tap an exercise to see its sets. Use a separate edit target for title and optional comment. Add by typing a new name or choosing a suggestion from Sessions and Templates. No metadata setup is required.
- Show set number, load, reps where applicable, duration, rest, side and color-coded effort when available. Clearly distinguish planned, running, awaiting details and completed sets. Keep a prominent action for the next available step.

## Acceptance direction

- A user can add a movement during a session, time a set, enter details and review it without visiting Library. A Template can be edited without starting a timer.
- Search or filter long lists without renumbering sets, changing rest intervals or losing access to a running set. Matching titles in separate workout slots open by the correct IDs.

Builds on [Browse and edit weekly sessions](../specs/2026-12-27-browse-weekly-sessions.md) and [Find templates and exercises in Library](../specs/2026-12-27-search-workout-library.md).


## Implementation

1. Adapt [workout detail](../../../src/features/workouts/session.tsx) and [exercise rows](../../../src/features/workouts/exercises/exercise-list-item.tsx). Keep duration and applicable kg/min for Sessions, planned counts for Templates and separate row and pencil targets. Filter by title without mutating workout order.
2. Keep [exercise creation and editing](../../../src/features/workouts/exercises/exercise-editor.tsx) structured. Use [title suggestions](../../../src/global/hooks/use-all-session-data.ts), preserve the delete guard, open the new exercise after creation and return to the workout after update. A rename only edits its own entry.
3. In [exercise detail](../../../src/features/workouts/exercises/exercise.tsx) and [set rows](../../../src/features/workouts/exercises/set-list-item.tsx), derive original numbers and rest from the full workout before filtering by set number or status. Use the existing effort roles. Show running rest only when appropriate. Let long lists scroll clear of the main action.
4. Route a new Session set to the idle timer, a planned or running row to its timer by ID and a finished row to its details. Preserve the existing guard against adding another set while one is unfinished. Template sets go directly to details. Leave timer and editor internals to their own stories.

## Verification

- Walk through a blank Session, a Template and a copied workout with repeated titles and out-of-order starts. Check Add, pencil, cancel, delete confirmation and failed writes. Verify Back and tab changes preserve the right parent.
- Use at least 12 exercises and 12 sets with filtered-out neighbors, both tracking modes and missing effort. Verify set numbers, rest across exercises, side and effort labels, timer resume and access to the last row.

Apply the [shared checks](../README.md#redesign-checks) to this story.

## Decisions and validation

Use chronological starts across all exercises in this workout for rest. A copied set keeps its planned values. A stopped set needs details until weight and applicable reps are defined, including explicit nulls from imported data. Keep the first unfinished action available through filters.

Android verification and before/after captures belong to the coordinating review.
