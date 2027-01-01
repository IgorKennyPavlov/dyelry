# Calculate exercise trends

[Exercise trends](../../../src/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trends.ts) computes one point per matching Session without writing workout data. The caller supplies the active profile's Sessions, exact exercise title, current tracking mode (default Reps) and optional [period](../../../src/app/progress/period/period.ts).

## Points and readings

- Use a valid [Session start](../../../src/shared/helpers.ts) within the selected range, inclusive at the start and exclusive at the end. Sort by start and then Session ID. Combine matching slots in recorded order, skip planned sets and omit Sessions with no matching recorded sets. Current work counts as soon as its inputs are available.
- Both modes report maximum signed weight in kg. In Reps mode, exclude sets with an explicit 0 reps from Max weight, including ties, period highs and warnings for that measure. A completed rep marked Failed still qualifies. A missing rep count leaves the weight eligible. If every attempt was missed, keep the Session and its set details, with a gap for Max weight. In Time mode, ignore rep counts when comparing weights.
- Reps reports maximum set volume and total volume from kg times reps. Time reports maximum and total completed seconds from each set's start and end, excluding rest. Muscle allocation and tension estimates do not affect these values.
- Preserve zero and full precision. Missing or nonfinite inputs affect only dependent measures. Reversed or incomplete durations are unavailable. A total with some missing contributions is partial. An entirely missing or overflowing result has a null value and no contributors.
- Unsided work produces one reading. If any set has a side, calculate left and right separately, including unsided sets once on each side. Each set keeps its raw ID and slot ID. Match each reading's `setKeys` to the point's set `key` to identify every tied winner or total contributor, even when slots reuse set IDs.

## Verification

[Focused tests](../../../tests/unit/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trends.test.ts) cover repeated slots, same-date Sessions, side comparisons, signed loads, overflow, ties, missed attempts, missing values and mode changes. The [bodyweight tests](../../../tests/integration/bodyweight-report.test.ts) check that a miss with a negative calculated load still warns in the Session but leaves Max weight complete. The volume example totals 1670 kg x reps with a maximum of 750. Holds of 24, 42 and 58 seconds total 124 seconds.

The focused suite, full Bun suite, `bun run check`, `git diff --check` and documentation link check passed. Native presentation and chart interaction belong to the dependent chart item.

[Workflow](../README.md#progression-charts)
