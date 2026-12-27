# Enter and correct set details

## Implementation

1. Adapt [SetEditor](../../../../../src/features/workouts/sets/set-editor.tsx) with [the existing draft hook](../../../../../src/global/hooks/use-editor-draft.ts). Read mode and side requirements from the exercise title. Use completed duration in both Session modes. Keep the rest clock tied to the set end and clean up updates on blur.
2. Use accessible increment and decrement controls around a directly editable value. Start with the preview increments of 2.5 kg and one rep. Keep finer values available through direct entry. Handle decimal separator normalization at the [validation boundary](../../../../../src/global/schemas.ts). Preserve zero, supported legacy nulls and stored placeholder reps for Time. Never require a rep count for Time. Keep history-based prefilling separate.
3. Resolve missing effort to Feels.Ok when initializing any draft. Use [existing labels and color roles](../../../../../src/global/constants.ts) in all three places. Keep stored effort optional and use a checkmark as well as color. Localize through [English](../../../../../src/global/i18n/en-US.json) and [Russian](../../../../../src/global/i18n/ru-RU.json).
4. Validate at Save. Preserve [successful write handling](../../../specs/2026-12-07-navigate-after-successful-workout-writes.md), the delete confirmation and return to the correct exercise. A failed write retains the entered values and interval.

## Verification

- Exercise all five effort values, old missing effort, weight-only corrections, Back without edits, discard and retry. Verify selected labels and matching history colors in light and dark appearances.
- Check decimal input, blank and invalid fields, 0 kg, side validation, keyboard coverage and direct edits after stepping. Compare Reps, Time, an old timed placeholder and a planned Template. Verify rest ticks never reset the draft.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
