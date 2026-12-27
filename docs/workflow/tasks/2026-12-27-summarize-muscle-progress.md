# Summarize muscle progress

I want a longer report to tell me both how much work I did and how much that amounts to per week. The figures, list and detail must all use the same numbers.

## Scope and acceptance

- Derive one summary per [muscle](../../../src/global/constants.ts), keyed by stable muscle ID. Include all 19, even when a period has no work. Preserve the existing report's totals, coverage and exercise breakdowns.
- Keep the [current calculations](../specs/2026-12-07-track-tension-time.md#progress-metrics). Sets count each eligible set once for every assigned muscle. Volume uses weighted kg·reps. Estimated tension uses completed seconds, tension percentage and muscle share. Retain left and right values and missing sides. Never sum the two credits for one bilateral set.
- Preserve a measured zero. When only timed work exists, rep volume is unavailable. An incomplete interval supplies no tension. A muscle with no eligible sets reports zero sets and zero work, distinct from work with an unavailable measure.
- For bounded periods longer than seven local dates show the actual total and derive its weekly average over all selected dates, including rest days. Seven days needs just the total. Supply raw totals for shorter spans and All time. Target comparisons are separate.
- This step is calculation and automated coverage only. Preserve today's screens, storage, language and public report behavior.

## Implementation and validation

1. Build a small pure projection under [stats](../../../src/features/stats/) that consumes the result of [getReport](../../../src/features/stats/weekly-stats.ts) and the resolved [period range](../../../src/features/stats/period.ts). Reuse the muscle catalog. Keep the existing report sparse. Avoid another pass over workout history or duplicating load and timing formulas.
2. Reuse local calendar arithmetic from period navigation. Count dates in the half-open range, independent of elapsed hours. For more than seven dates use total × 7 / number of dates for each available value. Keep full precision through aggregation. A missing side stays missing. Do not infer the start of All time from the oldest set.
3. Mirror new logic in [unit tests](../../../tests/unit/features/stats/). Verify 39 sets in 30 dates gives 9.1 per week, including a shifted range crossing a daylight saving change. Cover 1, 7, 8 and 90 days, an empty period and All time.
4. Exercise the real report with mixed rep and timed work, planned and active sets, incomplete timers, bilateral and single-sided work, zero and legacy null shares. Check the existing missing-weight and missing-rep behavior. Two 45-second holds with full credit yield 90 seconds per side and unavailable volume. Check repeat calls leave the input unchanged.

Run the focused tests, `bun run check`, `bun test` and `git diff --check`. Verify workflow links at each promotion. The first Android comparison belongs to the consuming screen.

[Progress redesign](../README.md#progress-redesign)
