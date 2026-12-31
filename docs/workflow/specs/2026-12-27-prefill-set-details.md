# Prefill from previous set

[Set entry](2026-12-27-redesign-set-entry.md) offers editable weight and reps in fresh Session drafts. Time mode suggests only weight. Templates never request suggestions. Session positions created from Templates use the same lookup after timing. The [bodyweight rules](2026-12-28-prefill-bodyweight-sets.md) source each field independently.

[Prescriptions](2026-12-28-share-training-programs.md#prefilling-program-sets) can supply exact values or limit eligible suggestions. [Manual copy](2026-12-30-copy-set-values-from-history.md) is independent of this setting.

## Preference

The [Settings row](../../../src/app/settings/prefill-settings.tsx) toggles "Prefill from previous set" across profiles. The [shared setting](2026-12-30-isolate-profile-storage.md) keeps the `prefillNewSets` key and defaults to on. A failed save leaves the previous value in effect.

## Matching and editing

- [SetEditor](../../../src/app/workouts/set-editor/set-editor.tsx) snapshots the current Session and preference when the draft opens. Saved or partial details, copied metrics, explicit zero and legacy nulls take precedence even after Start clears the planned marker.
- The [lookup](../../../src/app/workouts/set-editor/set-prefill.ts) uses the current Exercise ID in that Session. Exclude the target set itself. Candidates need a valid completed interval ending by the target start, finite weight and, for reps tracking, finite reps. Planned sets are ineligible. Use the latest eligible end at or before this set started. Never fall back to a different Exercise with the same title or an earlier Session. A new Exercise starts blank even after a matching set elsewhere. The only exception is [body weight](2026-12-28-prefill-bodyweight-sets.md) within this Session.
- Unilateral sets require a side from the plan or the selector above the metrics. Only that side qualifies. Changing sides replaces untouched suggestions and clears them when no match exists. Typed, stepped and manually cleared fields keep their values. The hint identifies this Exercise while a suggestion remains.
- Suggestions alone leave the draft clean. Save resolves the selected side and validates before writing. Prefill supplies no side, effort, comment or timestamps. Absent effort defaults to OK.

## Verification

- [Bun lookup tests](../../../tests/unit/app/workouts/set-editor/set-prefill.test.ts) cover actual end order, repeated Exercise names, a final lighter set, scoped IDs, incomplete sets, side filtering, zero, nullable metrics and Time. Separate Bun mocks cover read fallback, duplicate write prevention, failed writes, retry and persisted off. No physical storage fault was injected.
- The [Android prefill case](../../../tests/e2e/flows.ts) verifies both source labels. Left uses 70 kg from this Exercise and nine reps from its target. It skips 77 kg on Right and 78 kg in another Bench occurrence. Copying 78 kg x 7 by hand changes the draft until Save and keeps the side and prescription.

### Earlier Android checks

These checks predate the restriction to the current Exercise. They do not verify the new scope or labels.

- Fold7 cover checks cover Dark English and 320 dp Light Russian at 1.3 font scale. The full row toggles prefill. Off survives restart and retains explicit plans. With identical target IDs, Test suggests 65 x 11 and Tester suggests 37.5 x 5.
- A blank unilateral draft waits for selection. Left suggests 20 x 9 and Right 22.5 x 11. Typed, cleared and stepped weight stays manual as reps change. Switching immediately before Save records Right 25 x 11 with OK. The next Right suggestion reflects 25 x 11. An older Left-only match clears on Right. Back and Discard leave empty sets without stored numbers.
- Android checks also cover repeated titles, out-of-order sets, incomplete and legacy values, Russian decimal 8,25 and Time with 0 kg and no reps. iOS and TalkBack audio remain unverified.

[Redesign sequence](../README.md#redesign-stories)
