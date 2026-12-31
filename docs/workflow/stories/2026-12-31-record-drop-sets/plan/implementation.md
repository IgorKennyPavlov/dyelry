# Record drop sets

## Prepare and record stages

1. Add [the shortcut](../README.md#preparing-a-drop-set) to the Template editor's Add set dropdown. Map the [three-stage example](../README.md#example) to the [shared sequence](../../../tasks/2026-12-31-compose-workouts-from-templates.md). Keep a distinct set ID per stage. Attach group information to the Session copy so an edit to the source cannot rewrite history.
2. Use the [current timer](../../../specs/2026-12-27-focus-set-timer.md) for each stage. The shortcut defers the [editor](../../../specs/2026-12-27-redesign-set-entry.md) until the end by default. Honor changes made in Results independently of Groups. Measure taps between loads with confirmation on and off. Keep measured rest, pending details and actual results separate from planned values.
3. Reuse [set entry](../../../../../src/app/workouts/set-editor/set-editor.tsx) with stage navigation. Advance only after a successful save. Resume pending results without overwriting previous entries. Preserve ordinary [prefill](../../../specs/2026-12-27-prefill-set-details.md), [Progress](../../../specs/2026-12-27-inspect-training-progress.md) and [backup](../../../specs/2026-12-28-back-up-profile-preferences.md) behavior.

## Verification direction

- Cover timed holds, side-specific sets, weighted, unassisted and assisted pull-ups. Verify stage navigation keeps effort and notes separate. Check a missed boundary stays one interval. Test deletion and early finish with two, one and zero recorded stages remaining, including both choices for one survivor.
- Verify the final 40 kg x 10 can prefill the next untargeted set in this Exercise only. Repeat in a second occurrence and a new Session. Verify no stage crosses those boundaries.

- Check that 80 x 8, 60 x 6 and 40 x 10 contribute 1,400 kg-reps. Correct the middle stage to 5 reps and verify 1,340 kg-reps with the same recorded times. Verify three recorded sets in Progress and one expandable drop set in history. Compare tension and exposure with three ungrouped sets using the same measurements.
- Cover cancellation, a failed write and retry, restart, End sequence after two stages and a backup round trip. Verify that the third stage stays planned and another sequence remains available. Confirm that no stage is lost or duplicated and that an ordinary set remains unchanged.
- During implementation run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Compare the same sequence before and after. Record iOS checks when available.

[Story](../README.md) | [Active stories](../../../README.md#active-stories)
