# Prefill bodyweight sets

The global [Prefill from history](2026-12-27-prefill-set-details.md) preference also governs [bodyweight drafts](../../../src/app/workouts/set-editor/set-editor.tsx). A [lookup](../../../src/app/workouts/set-editor/set-prefill.ts) considers completed, non-planned sets that ended by the target start and excludes the target's scoped identity. Prefer this Session, then the latest eligible result in the profile.

- Body weight can come from any exercise or side with a structured measurement.
- Adjustment kind and amount come together from the exact title and applicable side. Bodyweight only replaces an earlier adjustment.
- Reps use the last eligible reps for that movement and side. Time omits reps. A recorded weight alone supplies no body weight or adjustment.
- Suggestions identify their source Session category. Saved inputs, manual edits and explicit clears take priority. Changing sides refreshes untouched suggestions. Save validates the resulting draft.

## Verification

[Lookup tests](../../../tests/unit/app/workouts/set-editor/set-prefill.test.ts) cover different sources, changed sides, planned and future sets, ordinary weights, no adjustment and Time. The editor keeps draft values local until Save.

On the signed Android build, a second timed set in the same Session suggested 80 kg body weight, 10 kg assistance and eight reps. The load at 65% was 42 kg. Saving, restarting and exporting retained the separate inputs with a fresh ID and interval. The first set was unchanged.
