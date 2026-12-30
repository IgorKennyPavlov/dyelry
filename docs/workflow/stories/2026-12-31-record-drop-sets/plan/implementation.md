# Record drop sets

## Compare the recording flows

1. Trace the [three-stage example](../README.md#example-to-explore) through the [current timer](../../../specs/2026-12-27-focus-set-timer.md) and [editor](../../../specs/2026-12-27-redesign-set-entry.md). Count the actions between the last rep at one weight and the first at the next.
2. Try a single timing interval with stage entry after Stop and a flow with a large control to mark a drop. Compare interruptions, opportunities for accidental taps and what can be measured accurately. Include an unplanned drop and an early finish.
3. Resolve the [open questions](../questions.md) before choosing the stored representation. Trace the consequences for [rest](../../../specs/2026-12-27-navigate-workout-details.md#sets), [prefill](../../../specs/2026-12-27-prefill-set-details.md), [Progress](../../../specs/2026-12-27-inspect-training-progress.md) and [backups](../../../specs/2026-12-28-back-up-profile-preferences.md). Keep measured intervals distinct from any estimates.

## Verification direction

- Check that 80 x 8, 60 x 6 and 40 x 10 contribute 1,400 kg-reps. Correct the middle stage to 5 reps and verify 1,340 kg-reps with the same recorded times. Verify the agreed set count independently.
- Cover cancellation, a failed write and retry, restart, partial completion and a backup round trip. Confirm that no stage is lost or duplicated and that an ordinary set remains unchanged.
- During implementation run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Compare the same sequence before and after. Record iOS checks when available.

[Story](../README.md) | [Open questions](../questions.md)
