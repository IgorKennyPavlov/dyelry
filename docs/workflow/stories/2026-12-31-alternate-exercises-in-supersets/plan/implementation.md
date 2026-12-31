# Alternate exercises in supersets

## Prepare and follow rounds

1. Expand the [round draft](../README.md#prepare-one-round) into ordinary sets with fresh IDs. Reuse a new Exercise for repeated rows of the same Movement within this superset only. Keep round order and explicit row positions. Expand drop stages into the same sequence and copy their groups per round. Save independent sets so editing one target leaves the others intact.
2. Use the existing Session, Exercise and set IDs. Let the shortcut prepare one sequence with [set details](../../../specs/2026-12-27-redesign-set-entry.md) after each round. Follow the edited result entry points with the [timer](../../../specs/2026-12-27-focus-set-timer.md). Preserve grouping in history and backups independently of the source Template.
3. Trial the [results flow](../README.md#enter-results-between-rounds) on a phone. Defer a full round, enter some results, go Back and continue lifting. Verify failed saves leave the current draft open. Keep live reordering out of this flow. Include chronological entry and return after Save in the final hands-on review.
4. Persist the current sequence position and pending result references with the Session. Test [resuming](../README.md#interruption-and-removal) after navigation, restart and explicit End sequence. Use the ordinary Exercise deletion preview, remove only confirmed references and update surviving groups and positions together. Verify repeated titles, multiple rounds and an independent finisher.

## Verification direction

- Extend the [set history tests](../../../../../tests/unit/app/workouts/exercise-detail/set-history.test.ts) for alternating exercises. Use the [Session timeline](../../../../../src/app/workouts/exercise-detail/set-history.ts) to measure actual rest. Test that navigation and failed starts never end rest. Where cues are available, check cancellation on successful Start and no stale cue when returning to the previous exercise.
- Test the [two-round example](../README.md#two-round-example) and the [nine-set and fifteen-set cases](../README.md#acceptance-direction) with both Stop preferences. Check repeated insertion, unchanged warm-ups, sides chosen after Stop, a later single-round edit, deferred results and correct Progress totals. Confirm the narrow layout keeps the drop stages editable one at a time.
- During implementation run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Compare before and after with the same exercises and capture any iOS results available.

[Story](../README.md) | [Active stories](../../../README.md#active-stories)
