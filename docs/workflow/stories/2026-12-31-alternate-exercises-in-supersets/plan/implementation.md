# Alternate exercises in supersets

## Prepare and follow rounds

1. Trace the [two-round example](../README.md#example-to-explore) through the [shared sequence](../../2026-12-31-compose-workouts-from-templates/README.md). Compare the actions between the current [exercise screen](../../../../../src/app/workouts/exercise-detail/exercise-detail.tsx) and the next idle timer with a prepared round. Include setup and both Stop preferences.
2. Use the existing Session, Exercise and set IDs. Save measured times before suggesting the next Exercise. Keep the [timer](../../../specs/2026-12-27-focus-set-timer.md) and ordinary navigation available. Defer [set details](../../../specs/2026-12-27-redesign-set-entry.md) to the end of a round. Preserve grouping in history and backups independently of the source Template.
3. Resolve the [open questions](../questions.md) with an extra warm-up, unequal set counts and an unavailable station. Include repeated Movement names and a superset of two drop sets. Check that the lifter can identify the next set, deviate from the order and recover pending results.

## Verification direction

- Extend the [set history tests](../../../../../tests/unit/app/workouts/exercise-detail/set-history.test.ts) for alternating exercises. Use the [Session timeline](../../../../../src/app/workouts/exercise-detail/set-history.ts) to measure actual rest. Test that navigation and failed starts never end rest. Where cues are available, check cancellation on successful Start and no stale cue when returning to the previous exercise.
- Exercise two rounds, an interruption, unequal counts and a normal workout with disposable data. Verify set identity, side, elapsed times, saved values and Progress totals. Check that an unchosen suggestion leaves the data unchanged.
- During implementation run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Compare before and after with the same exercises and capture any iOS results available.

[Story](../README.md) | [Open questions](../questions.md)
