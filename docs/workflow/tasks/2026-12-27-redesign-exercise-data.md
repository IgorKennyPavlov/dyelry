# Edit exercise data in one place

I can start logging with a movement name and add detail later. One place controls how that movement is tracked and how it contributes to my history.

## Direction

- Open the same Exercise Data screen from Library and any shortcut. Identify the movement by its exact saved title. Keep the workout's title and comment editor separate.
- Keep Reps / Time and unilateral status on the exercise. Missing metadata means Reps and no side prompt. Configure these properties here, never while entering a set.
- Keep tension percentage, optional body-weight rate and multiple muscle shares. Explain that saving new settings recalculates reports for that title. Confirm removal of Exercise Data and distinguish it from deleting the workout.

## Acceptance direction

- A new title works without metadata. Configuring it later affects matching Sessions and Templates. Recorded sets and timestamps stay intact.
- A movement can have several independent shares totaling more than 100%. A duplicate muscle or share over 100% cannot be saved. Returning from the editor preserves the caller's location and filters.

Builds on [Find templates and exercises in Library](../specs/2026-12-27-search-workout-library.md).

## Implementation

1. Adapt the [Exercise Data route](../../../src/app/%28tabs%29/%28library%29/exercise-data/%5BexerciseTitle%5D.tsx) and [editor](../../../src/features/exercise-data/exercise-data-editor.tsx). Keep the exercise title intact in the route, including slashes and spaces. Preserve exact-title lookup and use a known return context with Library / Exercises as fallback. Leave the Progress shortcut to the reporting story.
2. Use the [tracking rules](../specs/2026-12-07-track-tension-time.md) and [schemas](../../../src/global/schemas.ts). New tension defaults are 75% for Reps and 100% for Time until edited. Preserve saved overrides, 0% and nullable legacy fields. Require finite tension from 0 to 100.
3. Show each muscle with its own editable percentage and remove action. Offer searchable unassigned choices from [the existing groups](../../../src/global/constants.ts). Preserve per-share validation without normalizing the sum. Route all writes through the [Exercise Data store](../../../src/store/persistent-store/exercise-data-store.ts). Guard deletion and use the existing draft and failed-write behavior.

## Verification

- Configure Bench press with three shares of 70%, 25% and 40%. Reopen, edit, remove and re-add a muscle. Check duplicate prevention, explicit zero, blank tension, saved overrides and a failed Save.
- Check a timed hang, a unilateral exercise and two similar Cyrillic titles. Verify a historical set keeps its raw fields as reports recalculate. Cancel deletion, then confirm on a disposable record. Verify its Sessions and Templates survive.

Apply the [shared checks](../README.md#redesign-checks) to this story.
