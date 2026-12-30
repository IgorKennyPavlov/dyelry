# Alternate exercises in supersets

## Explore the interaction

1. Trace the [two-round example](../README.md#example-to-explore) through the current [exercise screen](../../../../../src/app/workouts/exercise-detail/exercise-detail.tsx). Count the actions from saving one set to reaching the next idle timer. Include the first switch and any setup.
2. Compare a direct switch with explicit grouping using the same example. Repeat with no planned sets, an extra warm-up and an unavailable station. Check whether the lifter can identify the destination, stay on the current exercise or exit without extra steps. Resolve the [open questions](../questions.md) before selecting a design.
3. Keep the existing Session, exercise and set IDs. Check repeated exercise titles and out-of-order work. Preserve the [timer](../../../specs/2026-12-27-focus-set-timer.md), [set editor](../../../specs/2026-12-27-redesign-set-entry.md) and existing manual navigation. If grouping needs persistence, define copy, removal, restart and backup behavior before changing storage.

## Verification direction

- Extend the [set history tests](../../../../../tests/unit/app/workouts/exercise-detail/set-history.test.ts) for alternating exercises. Use the [Session timeline](../../../../../src/app/workouts/exercise-detail/set-history.ts) to measure actual rest. Test that navigation and failed starts never end rest. Where cues are available, check cancellation on successful Start and no stale cue when returning to the previous exercise.
- Exercise two rounds, an interruption, unequal counts and a normal workout with disposable data. Verify set identity, side, elapsed times, saved values and Progress totals. Check that an unchosen suggestion leaves the data unchanged.
- During implementation run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Compare before and after with the same exercises and capture any iOS results available.

[Story](../README.md) | [Open questions](../questions.md)
