# Enter and correct set details

The [set editor](../../../src/features/workouts/sets/set-editor.tsx) shows the exercise and set number. Sessions show recorded duration for both tracking modes. The editor uses [set history](../../../src/features/workouts/exercises/set-history.ts) to show live rest only for the latest activity across Sessions while details are pending. Rest counts from the recorded end and stops updating on blur. Earlier sets omit rest in the editor. History shows the interval to the next start within the same Session. [Templates](2026-12-28-plan-bodyweight-sets.md) show set positions and sides without a live clock. [Bodyweight entry](2026-12-28-log-bodyweight-sets.md) separates body weight and adjustments.

- [Metric inputs](../../../src/features/workouts/sets/metric-input.tsx) step by 2.5 kg or one rep and support direct entry. [Save validation](../../../src/global/schemas.ts) accepts decimal commas and points, distinguishes zero from legacy nulls and requires missing metrics. Time hides reps and preserves stored placeholders. Unilateral exercises require Left or Right.
- Five effort choices share [history colors](../../../src/features/workouts/effort-styles.ts). A checkmark identifies the selection. Missing effort defaults to Ok in the draft. Save records that choice and preserves explicit ratings unless edited.
- Comments are optional. Save and Delete share one row with equal widths. Save is on the left with a checkmark. Delete is on the right with a trash icon and requires confirmation. Back guards changed drafts. [Successful writes](2026-12-07-navigate-after-successful-workout-writes.md) return to the exercise. Failed writes retain the draft. Corrections preserve recorded timestamps.

## Verification

[Unit tests](../../../tests/unit/global/set-entry.test.ts) cover decimal input, invalid values, zero, null and timed metrics.

General checked the Fold7 cover in Dark English and a 320 dp layout in Light Russian at 1.3 font scale.

- All five effort colors and both side positions displayed with one checkmark per selected group after the fix. Checks included canceling Delete, discarding edits and reaching the bottom comment field with the keyboard open.
- Back left unrated history unchanged. A denied write retained the 7,5 draft and stored bytes. Retry changed only weight to 7.5 and missing effort to Ok. General stepped weight and reps and discarded a change to Hard.
- A timed correction from 0 to 2.5 preserved 33 legacy reps and both timestamps with reps hidden. The Template showed planned Right 25 x 8 without timing.
- After Stop, blank metrics blocked Save. With 0 kg and one rep, missing side also blocked Save. Rest advanced while fields stayed in place. The stored snapshot matched after discard.

[History tests](../../../tests/unit/features/workouts/exercises/set-history.test.ts) cover pending details across exercises and Sessions. On the Fold7 cover in Dark mode, General verified that a pending set with a later start showed no clock in the editor and retained 1 min 39 s in history. A pending set in an earlier Session also showed no clock. Live rest on the latest pending set advanced from 265 to 269 seconds.

iOS and TalkBack audio remain unverified.
