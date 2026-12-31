# Copy set values from history

Last time I benched 40 kg x 12, 60 kg x 10, 80 kg x 8, 80 kg x 7 and 60 kg x 10. Today I skipped a warm-up. I want to choose last time's third set, change 8 reps to 7 and save without typing the weight.

## See previous results

Before Start, offer a compact, read-only list on the Exercise screen. Show up to ten earlier recorded sets of the same [Movement](2026-12-31-introduce-movements.md) in this profile, newest first. Use one plain list across Sessions, repeated Exercises and sides. Show the date, side where relevant and available results. No groups, filters, search or further pages. Hide an empty list and keep it off the running timer. Browsing before Start never prepares a draft.

## Copy deliberately

After Stop, tap any row in the [set editor](../specs/2026-12-27-redesign-set-entry.md) to copy its compatible values into the draft. The tap can replace values the lifter already typed or cleared. Missing measurements leave the corresponding fields alone. Correct mistakes by editing or tapping another row. There is no confirmation or Undo action. Only Save records the result.

| Source | What changes in the draft |
| --- | --- |
| Ordinary load | Copy the recorded weight when applicable, including zero. |
| Reps | Copy the count for a reps exercise. For a timed hold, copy only the applicable load. |
| Added weight or assistance | Copy the adjustment kind and amount. Preserve today's own body weight. |
| Bodyweight only | Select bodyweight only and clear a previous adjustment. |

Allow copying from either side without changing or assigning the destination side. Preserve the source, measured duration and timestamps, effort, personal notes and any prescription. The lifter can save a result that differs from the target.

Use the same interaction for spontaneous Sessions, [Templates](../stories/2026-12-31-compose-workouts-from-templates/README.md) and [Programs](../stories/2026-12-28-share-training-programs/README.md#targets-and-previous-results). Identify copied values separately from prescribed targets and local suggestions. Manual copying and preview remain available when [Prefill from previous set](../specs/2026-12-27-prefill-set-details.md) is off. Automatic prefill never reaches into this list.

## Acceptance

- Reproduce the skipped warm-up example with automatic prefill both on and off. Start with no automatic values from the previous Session, choose 80 kg x 8, change the reps and save. Check both workouts after restart.
- A previous workout ends in a 40 kg drop. Select its earlier 80 kg working set instead. A subsequent set in the current Exercise can suggest today's saved values with automatic prefill enabled.
- Open and collapse history, leave without saving and switch profiles. Verify no accidental writes, mixed histories or changes to measured times.
- With 12 earlier sets across several workouts, see exactly ten newest first. Before Start, tapping a row cannot seed a draft. After Stop, copy a right-side set into a left-side draft. Keep Left selected. Replace a manually typed load but preserve the current rep count when the source has none.
- Copy assistance and then bodyweight only. Check that assistance clears and the lifter's own weight is unchanged. Copy a timed hold and verify its old duration never replaces the timer reading.
- Copy a compatible result alongside a prescription and save a different actual result. Keep the prescription and the source unchanged. Confirm planned positions never appear as performed sets.

## Implementation

1. Reuse one compact list in read-only mode before Start and with tappable rows in the editor after Stop. Keep dates, sides and results legible on a narrow phone. Keep the list off the active timer.
2. Select the ten most recent earlier recorded sets by actual time and exact Movement name within the current profile. Include earlier sets in this Session. Exclude the current set, planned, running and future sets. Scope identity by Session, Exercise and set IDs. Keep this query independent of [automatic prefill](../../../src/app/workouts/set-editor/set-prefill.ts).
3. Apply the [field rules](#copy-deliberately) to the [editor draft](../../../src/app/workouts/set-editor/set-editor.tsx) in one action. Treat copied fields as manual edits. Preserve a missing field's current value, including explicit clears. Distinguish an explicit bodyweight-only choice from a missing adjustment. Keep existing validation, Save and Discard. No separate Undo state.
4. Verify the [examples](#acceptance) with synthetic data. Unit test the ten-set limit, repeated names, chronology, zero, absent fields, cross-side copying, Time, bodyweight adjustments, profile isolation and no history. Exercise opening, copying over edits, editing again, discarding and saving on Android with automatic prefill on and off.
5. Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../README.md#redesign-checks) at 320 dp and Fold7 cover width, in English and Russian with enlarged text and both themes. Record iOS results when available.

[Workout implementation order](../README.md#workout-implementation-order)
