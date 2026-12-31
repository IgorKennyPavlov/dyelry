# Record drop sets

## Prepare and record stages

1. Trace the [three-stage example](../README.md#example-to-explore) through the [shared sequence](../../2026-12-31-compose-workouts-from-templates/README.md). Keep a distinct set ID per stage. Attach group information to the Session copy so an edit to the source cannot rewrite history.
2. Use the [current timer](../../../specs/2026-12-27-focus-set-timer.md) for each stage and defer the [editor](../../../specs/2026-12-27-redesign-set-entry.md) until the end. Measure taps between loads with confirmation on and off. Keep measured rest, pending details and actual results separate from planned values.
3. Resolve the [remaining questions](../questions.md) about adjustments and [prefill](../../../specs/2026-12-27-prefill-set-details.md). Check early finish, review of individual stages in history, [Progress](../../../specs/2026-12-27-inspect-training-progress.md) and [backups](../../../specs/2026-12-28-back-up-profile-preferences.md).

## Verification direction

- Check that 80 x 8, 60 x 6 and 40 x 10 contribute 1,400 kg-reps. Correct the middle stage to 5 reps and verify 1,340 kg-reps with the same recorded times. Verify three recorded sets in Progress and one expandable drop set in history. Compare tension and exposure with three ungrouped sets using the same measurements.
- Cover cancellation, a failed write and retry, restart, partial completion and a backup round trip. Confirm that no stage is lost or duplicated and that an ordinary set remains unchanged.
- During implementation run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Compare the same sequence before and after. Record iOS checks when available.

[Story](../README.md) | [Open questions](../questions.md)
