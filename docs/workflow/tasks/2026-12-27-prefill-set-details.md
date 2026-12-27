# Prefill set details from workout history

I usually repeat the same load and reps. I want the new set ready to correct or save, with a way to turn that help off everywhere.

## Direction

- Add one app-wide "Prefill new sets" preference in Settings, on by default. Keep history strictly within the current profile. Turning it off leaves otherwise empty values blank and preserves explicit plans.
- Suggest the last completed matching set's weight and reps, or only weight for Time. Prefer the same Session, then earlier Sessions. Match the exact exercise title. Show a compact source hint so a suggestion is easy to distinguish from an actual entry.
- For unilateral movements, put Left / Right above weight and reps. Wait for the user to choose a side unless a Template supplies it. Use only history for that side, even if the other side has a more recent set.
- Offer suggestions only in a fresh Session details draft. Keep copied plan values, saved details and manual input. Never infer effort, side, comments or timestamps from history. Templates themselves do not use this preference.

## Acceptance direction

- A first set can use the last workout. The next set can use today's correction. An explicit zero is a value. No eligible match leaves the fields blank. The effort default remains "OK" when absent.
- Switching sides refreshes only suggested values. With no matching history, clear the previous side's suggestions and source hint. Keep manual edits and explicit Template values in place.
- Only Save persists the suggested numbers. Opening, canceling, rerendering, toggling the setting or changing accounts cannot overwrite an entry, save a suggestion or leak another profile's history.

Builds on [Enter and correct set details](../specs/2026-12-27-redesign-set-entry.md).

## Implementation

1. Implement a persistent preference through [Settings](../../../src/app/settings.tsx) following the [appearance preference](../../../src/global/appearance/appearance-preference.ts) storage pattern. Keep it outside workout files and exports. Handle startup, failed reads and failed writes without applying a late value over a draft.
2. Add a pure lookup next to [SetEditor](../../../src/features/workouts/sets/set-editor.tsx). Use the current profile's Sessions only. Match the exact title. For unilateral movements, require a selected side and filter by it before ranking candidates. Exclude records with no side or the opposite side, even when searching earlier Sessions. Exclude the target, planned and running rows, invalid intervals and incomplete metrics. Require an end no later than the target start. Compare actual end times within the same Session, including repeated titles, then earlier Sessions. Return values and a source identifier together.
3. Initialize the [editor draft](../../../src/global/hooks/use-editor-draft.ts) once for an eligible new set. Preserve [copied planned values](../../../src/features/workouts/copy-template-to-session.ts) after the [timer](../../../src/features/workouts/session/timer-attempt.tsx) clears the planned marker. Do not rely solely on that marker or treat a legacy null as a blank new set. Keep saved and partly entered details untouched. Do not mark suggestions alone as user edits.
4. Place the side selector above the numeric fields. Use a Template's side when provided. Otherwise wait for a selection before looking up unilateral history. Track the origin of each field so changing sides can refresh suggestions without overwriting typed, stepped, manually cleared or planned values. Clear stale suggestions when no match exists. Show the source hint only while a suggestion remains.

## Verification

- Test same-session and earlier-session selection, repeated titles, out-of-order planned starts, exact-name mismatches, future and incomplete records, zero and decimal loads, nullable history and Time mode.
- Log Left at 20 kg for 9 reps, then Right at 22.5 kg for 11 reps. Verify that a new unilateral set starts without suggestions. Choose Left, then Right and check the matching values. Override only the weight and switch back to Left. The manual weight must remain while reps return to 9.
- Check a side with no history, a match only in an older Session, a record without a side and a Template with a side and explicit load. Verify that switching sides clears stale suggestions and preserves manual and planned values. For Time, suggest only weight.
- Start from scratch and from a Template. Change the suggestion, trigger rest updates, cancel, reopen and save. Check the next set, existing edits, preference persistence across restart, profile isolation, failed storage and hydration during editing.

Apply the [shared checks](../README.md#redesign-checks) to this story.

## Local verification

- The editor snapshots the active profile's history and preference on open. Untouched metrics display a suggestion until a manual change, including clearing the input. Save resolves the current side before validation.
- Bun checks and 221 tests passed, including five history lookup tests. Relative links and whitespace checked.
- Android verification and captures are pending with General.
