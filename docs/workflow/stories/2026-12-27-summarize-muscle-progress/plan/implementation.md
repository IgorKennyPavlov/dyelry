# Summarize muscle progress

1. Build a small pure projection under [stats](../../../../../src/features/stats/) that consumes the result of [getReport](../../../../../src/features/stats/weekly-stats.ts) and the resolved [period range](../../../../../src/features/stats/period.ts). Reuse the muscle catalog. Keep the existing report sparse. Avoid another pass over workout history or duplicating load and timing formulas.
2. Reuse local calendar arithmetic from period navigation. Count dates in the half-open range, independent of elapsed hours. For more than seven dates use total × 7 / number of dates for each available value. Keep full precision through aggregation. A missing side stays missing. Do not infer the start of All time from the oldest set.
3. Mirror new logic in [unit tests](../../../../../tests/unit/features/stats/). Verify 39 sets in 30 dates gives 9.1 per week, including a shifted range crossing a daylight saving change. Cover 1, 7, 8 and 90 days, an empty period and All time.
4. Exercise the real report with mixed rep and timed work, planned and active sets, incomplete timers, bilateral and single-sided work, zero and legacy null shares. Check the existing missing-weight and missing-rep behavior. Two 45-second holds with full credit yield 90 seconds per side and unavailable volume. Check repeat calls leave the input unchanged.

Run the focused tests, `bun run check`, `bun test` and `git diff --check`. Verify workflow links at each promotion. The first Android comparison belongs to the consuming screen.

[Story](../README.md)
