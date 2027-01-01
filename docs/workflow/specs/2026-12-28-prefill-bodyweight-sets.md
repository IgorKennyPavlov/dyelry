# Prefill bodyweight sets

The global [Prefill from previous set](2026-12-27-prefill-set-details.md) preference also governs [bodyweight drafts](../../../src/app/workouts/set-editor/set-editor.tsx). A [lookup](../../../src/app/workouts/set-editor/set-prefill.ts) considers completed, non-planned sets that ended by the target start and excludes the target's scoped identity. Consider this Session only. Use the most recent eligible measurement for each field.

- Only the lifter's own body weight can come from another Exercise or side with a structured measurement in this Session.
- Adjustment kind and amount come together from this Exercise and the applicable side. A matching title in another Exercise does not qualify. Bodyweight only replaces an earlier adjustment.
- Reps use the last eligible reps for this Exercise and side. Time omits reps. A recorded weight alone supplies no body weight or adjustment.
- Hints identify the current Session for body weight and this Exercise for the adjustment and reps. Saved inputs, manual edits and explicit clears take priority. Changing sides refreshes untouched suggestions. Save validates the resulting draft.

## Verification

[Lookup tests](../../../tests/unit/app/workouts/set-editor/set-prefill.test.ts) cover different sources, changed sides, planned and future sets, ordinary weights, no adjustment and Time. The editor keeps draft values local until Save.

On the earlier signed Android build, before the scope and label change, a second timed set in the same Session suggested 80 kg body weight, 10 kg assistance and eight reps. The load at 65% was 42 kg. Saving, restarting and exporting retained the separate inputs with a fresh ID and interval. The first set was unchanged.
