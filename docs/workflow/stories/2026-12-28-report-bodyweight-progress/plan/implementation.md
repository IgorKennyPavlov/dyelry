# Report bodyweight progress

## Implementation

1. Follow the [exercise calculation](../../../../../src/features/stats/exercise-trends.ts), [muscle report](../../../../../src/features/stats/weekly-stats.ts) and [workout rate](../../../../../src/features/workouts/exercises/achieved-rate.ts) from one recorded set. Reuse the load calculation for structured sets and preserve each consumer's existing treatment of plain and legacy values.
2. Audit the [exercise chart](../../../../../src/features/stats/exercise-chart.tsx), [muscle summaries](../../../../../src/features/stats/muscle-summary.ts) and [trend buckets](../../../../../src/features/stats/muscle-trends.ts). Apply shares only where applicable. Sum before rounding. Keep partial totals, tied maxima, exact titles, side separation, active Sessions and planned exclusions.
3. Make the weight basis visible in detail and explain mixed periods. Keep original measurements available when inspecting a point. Use the same fixtures for the [history preview](../../2026-12-28-reconstruct-bodyweight-history/README.md).

## Verification

- Test the numerical examples in both report paths, including partial inputs, two sides, missing Exercise Data and a mixture of ordinary, legacy and structured sets. Compare legacy-only results with the baseline.
- On Android, trace one weighted and one assisted set through history, the weekly map, muscle detail and a longer trend. Check the exercise maxima and totals, a timed hold and an unmodified ordinary exercise.

[Story](../README.md) | [Open questions](../questions.md)
