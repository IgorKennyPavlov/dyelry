# Copy set values from history

1. Reuse one compact list in read-only mode before Start and with tappable rows in the editor after Stop. Keep dates, sides and results legible on a narrow phone. Keep the list off the active timer.
2. Select the ten most recent earlier recorded sets by actual time and exact Movement name within the current profile. Include earlier sets in this Session. Exclude the current set, planned, running and future sets. Scope identity by Session, Exercise and set IDs. Keep this query independent of [automatic prefill](../../../../../src/app/workouts/set-editor/set-prefill.ts).
3. Apply the [field rules](../README.md#copy-deliberately) to the [editor draft](../../../../../src/app/workouts/set-editor/set-editor.tsx) in one action. Treat copied fields as manual edits. Preserve a missing field's current value, including explicit clears. Distinguish an explicit bodyweight-only choice from a missing adjustment. Keep existing validation, Save and Discard. No separate Undo state.
4. Verify the [examples](../README.md#acceptance) with synthetic data. Unit test the ten-set limit, repeated names, chronology, zero, absent fields, cross-side copying, Time, bodyweight adjustments, profile isolation and no history. Exercise opening, copying over edits, editing again, discarding and saving on Android with automatic prefill on and off.
5. Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) at 320 dp and Fold7 cover width, in English and Russian with enlarged text and both themes. Record iOS results when available.

[Story](../README.md) | [Active stories](../../../README.md#active-stories)
