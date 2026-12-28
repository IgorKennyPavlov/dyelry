# Report bodyweight progress

## Implementation

1. Follow the [exercise calculation](../../../../../src/features/stats/exercise-trends.ts), [muscle report](../../../../../src/features/stats/weekly-stats.ts) and [workout rate](../../../../../src/features/workouts/exercises/achieved-rate.ts) from one recorded set. Reuse the load calculation for structured sets and preserve each consumer's existing treatment of plain and legacy values.
2. Audit the [exercise chart](../../../../../src/features/stats/exercise-chart.tsx), [muscle summaries](../../../../../src/features/stats/muscle-summary.ts) and [trend buckets](../../../../../src/features/stats/muscle-trends.ts). Apply shares only where applicable. Sum before rounding. Keep partial totals, tied maxima, exact titles, side separation, active Sessions and planned exclusions.
3. Show the inputs and current percentage when inspecting a point. Feed reconstructed and newly logged sets through the same calculation. Reuse the [history preview](../../2026-12-28-reconstruct-bodyweight-history/README.md) fixtures to verify that equivalent sets produce identical maxima and volume across the transition.
4. Track excluded sets separately from contributors in each calculated result. Use the active profile, Session ID, exercise slot ID and set ID to deduplicate and open the [set editor](../../../../../src/features/workouts/sets/set-editor.tsx). Recheck the target before opening. Keep report selection on return and leave normal workout navigation intact. Persist no review flags.

## Verification

- Test the numerical examples in both report paths, including partial inputs, two sides, missing Exercise Data and a mixture of ordinary, legacy and structured sets. Compare legacy-only results with the baseline.
- Cover zero, all loads excluded, mixed valid and negative loads, repeated exercise titles and reused set IDs. Verify that unrelated muscles, sides and dates stay clear. From a muscle total and an exercise point, open the right set, cancel, then correct it. Check that only remaining exclusions appear and that a percentage change updates all affected results.
- On Android, trace one weighted and one assisted set through history, the weekly map, muscle detail and a longer trend. Check the exercise maxima and totals, a timed hold and an unmodified ordinary exercise.

[Story](../README.md)
