# Prefill set details from workout history

[Set entry](2026-12-27-redesign-set-entry.md) offers editable weight and reps in fresh Session drafts. Time mode suggests only weight. Templates never request history. Session positions created from Templates use the same lookup after timing. The [bodyweight rules](2026-12-28-prefill-bodyweight-sets.md) source each field independently.

## Preference

The [Settings row](../../../src/features/settings/prefill-settings.tsx) toggles "Prefill new sets" across profiles. The [preference](../../../src/features/settings/prefill-preference.ts) defaults to on and lives outside workout files and exports. Startup waits for the read and falls back to on if it fails. The row disables during writes. Failure retains the previous value and shows an alert. Turning prefill off preserves explicit plans.

## Matching and editing

- [SetEditor](../../../src/features/workouts/sets/set-editor.tsx) snapshots the current profile's Sessions and preference when the draft opens. Saved or partial details, copied metrics, explicit zero and legacy nulls take precedence even after Start clears the planned marker.
- The [lookup](../../../src/features/workouts/sets/set-prefill.ts) matches exact titles across exercise slots. It excludes the target by Session, exercise and set ID. Candidates need a valid completed interval ending by the target start, finite weight and, for reps tracking, finite reps. Planned sets are ineligible. The latest end in this Session wins, then the latest eligible end in other Sessions.
- Unilateral sets require a side from the plan or the selector above the metrics. Only that side qualifies. Changing sides replaces untouched suggestions and clears them when no match exists. Typed, stepped and manually cleared fields keep their values. The hint identifies this or a previous Session while any suggestion remains.
- Suggestions alone leave the draft clean. Save resolves the selected side and validates before writing. History supplies no side, effort, comment or timestamps. Absent effort defaults to OK.

## Verification

- [Bun lookup tests](../../../tests/unit/features/workouts/sets/set-prefill.test.ts) cover ranking, imported set IDs, exact titles, incomplete history, side filtering, zero, nullable metrics and Time. Separate Bun mocks cover read fallback, duplicate write prevention, failed writes, retry and persisted off. No physical storage fault was injected.
- Fold7 cover checks cover Dark English and 320 dp Light Russian at 1.3 font scale. The full row toggles prefill. Off survives restart and retains explicit plans. With identical target IDs, Test suggests 65 x 11 and Tester suggests 37.5 x 5.
- A blank unilateral draft waits for selection. Left suggests 20 x 9 and Right 22.5 x 11. Typed, cleared and stepped weight stays manual as reps change. Switching immediately before Save records Right 25 x 11 with OK. The next Right suggestion reflects 25 x 11. An older Left-only match clears on Right. Back and Discard leave empty sets without stored numbers.
- Android checks also cover repeated titles, out-of-order sets, incomplete and legacy values, Russian decimal 8,25 and Time with 0 kg and no reps. iOS and TalkBack audio remain unverified.

[Redesign sequence](../README.md#redesign-stories)
