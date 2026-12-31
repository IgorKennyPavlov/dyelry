# Copy set values from history

## See previous results

[Recent sets](../../../src/app/workouts/recent-sets.ts) takes up to ten completed sets of the exact Movement across the active profile. The order is newest end time first, across Sessions, repeated Exercises and sides. Plans, invalid times, the current occurrence of the set and results after its start are excluded. The Exercise view is read-only. An empty list has no trigger. Starting a timer never opens this list.

## Copy deliberately

After Stop, [the history sheet](../../../src/app/workouts/recent-results.tsx) can replace compatible draft values, including fields the lifter typed or cleared. Only Save records them. Missing fields leave the draft alone.

- Ordinary loads copy weight, including zero. Repetition exercises also accept reps.
- Bodyweight loads copy the adjustment kind and amount. Bodyweight only clears an adjustment. Today's personal body weight stays in place.
- Either side can supply a value. Side selection, measured times, effort, notes, source results and the stored prescription stay untouched.

The editor distinguishes copied fields, targets and [automatic suggestions](2026-12-27-prefill-set-details.md). Manual copying works with automatic suggestions off. Editing or choosing another row corrects a draft.

## Verification

[History tests](../../../tests/unit/app/workouts/recent-sets.test.ts) cover time order, the ten-set limit, exact identities and compatible fields. [Prefill tests](../../../tests/unit/app/workouts/set-editor/set-prefill.test.ts) cover Exercise and side boundaries. On the Fold7 a synthetic earlier Session supplied 65 kg and 8 reps only after explicit selection.

[Workout implementation order](../README.md#workout-implementation-order)
