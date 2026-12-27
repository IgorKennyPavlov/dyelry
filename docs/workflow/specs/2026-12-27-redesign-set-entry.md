# Enter and correct set details

The [set editor](../../../src/features/workouts/sets/set-editor.tsx) shows the exercise and set number. Sessions show recorded duration for both tracking modes. While details are pending, rest counts from the recorded end and stops updating on blur. Templates show planned values without a live clock.

- [Metric inputs](../../../src/features/workouts/sets/metric-input.tsx) step by 2.5 kg or one rep and support direct entry. [Save validation](../../../src/global/schemas.ts) accepts decimal commas and points, distinguishes zero from legacy nulls and requires missing metrics. Time hides reps and preserves stored placeholders. Unilateral exercises require Left or Right.
- Five effort choices share [history colors](../../../src/features/workouts/effort-styles.ts). A checkmark identifies the selection. Missing effort defaults to Ok in the draft. Save records that choice and preserves explicit ratings unless edited.
- Comments are optional. Back guards changed drafts and Delete requires confirmation. [Successful writes](2026-12-07-navigate-after-successful-workout-writes.md) return to the exercise. Failed writes retain the draft. Corrections preserve recorded timestamps.

## Verification

[Unit tests](../../../tests/unit/global/set-entry.test.ts) cover decimal input, invalid values, zero, null and timed metrics.

General checked the Fold7 cover in Dark English and a 320 dp layout in Light Russian at 1.3 font scale.

- All five effort colors and both side positions displayed with one checkmark per selected group after the fix. Checks included canceling Delete, discarding edits and reaching the bottom comment field with the keyboard open.
- Back left unrated history unchanged. A denied write retained the 7,5 draft and stored bytes. Retry changed only weight to 7.5 and missing effort to Ok. General stepped weight and reps and discarded a change to Hard.
- A timed correction from 0 to 2.5 preserved 33 legacy reps and both timestamps with reps hidden. The Template showed planned Right 25 x 8 without timing.
- After Stop, blank metrics blocked Save. With 0 kg and one rep, missing side also blocked Save. Rest advanced while fields stayed in place. The stored snapshot matched after discard.

iOS and TalkBack audio remain unverified.
