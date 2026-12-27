# Prefill set details from workout history

## Implementation

1. Implement a persistent preference through [Settings](../../../../../src/app/settings.tsx) following the [appearance preference](../../../../../src/global/appearance/appearance-preference.ts) storage pattern. Keep it outside workout files and exports. Handle startup, failed reads and failed writes without applying a late value over a draft.
2. Add a pure lookup next to [SetEditor](../../../../../src/features/workouts/sets/set-editor.tsx). Use the current profile's Sessions only. Match the exact title. For unilateral movements, require a selected side and filter by it before ranking candidates. Exclude records with no side or the opposite side, even when searching earlier Sessions. Exclude the target, planned and running rows, invalid intervals and incomplete metrics. Require an end no later than the target start. Compare actual end times within the same Session, including repeated titles, then earlier Sessions. Return values and a source identifier together.
3. Initialize the [editor draft](../../../../../src/global/hooks/use-editor-draft.ts) once for an eligible new set. Preserve [copied planned values](../../../../../src/features/workouts/copy-template-to-session.ts) after the [timer](../../../../../src/features/workouts/session/timer.tsx) clears the planned marker. Do not rely solely on that marker or treat a legacy null as a blank new set. Keep saved and partly entered details untouched. Do not mark suggestions alone as user edits.
4. Place the side selector above the numeric fields. Use a Template's side when provided. Otherwise wait for a selection before looking up unilateral history. Track the origin of each field so changing sides can refresh suggestions without overwriting typed, stepped, manually cleared or planned values. Clear stale suggestions when no match exists. Show the source hint only while a suggestion remains.

## Verification

- Test same-session and earlier-session selection, repeated titles, out-of-order planned starts, exact-name mismatches, future and incomplete records, zero and decimal loads, nullable history and Time mode.
- Log Left at 20 kg for 9 reps, then Right at 22.5 kg for 11 reps. Verify that a new unilateral set starts without suggestions. Choose Left, then Right and check the matching values. Override only the weight and switch back to Left. The manual weight must remain while reps return to 9.
- Check a side with no history, a match only in an older Session, a record without a side and a Template with a side and explicit load. Verify that switching sides clears stale suggestions and preserves manual and planned values. For Time, suggest only weight.
- Start from scratch and from a Template. Change the suggestion, trigger rest updates, cancel, reopen and save. Check the next set, existing edits, preference persistence across restart, profile isolation, failed storage and hydration during editing.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
