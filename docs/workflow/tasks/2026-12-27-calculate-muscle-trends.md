# Calculate muscle trends

I want to see how work for one muscle changes within the selected dates and understand what made up each total.

## Acceptance

- Build chronological buckets for one muscle outside seven-date ranges. Use local days for shorter periods, Monday to Sunday weeks through 90 dates and calendar months for longer periods and All time. Bound All time to recorded history. Clip and mark incomplete calendar weeks and months, without extrapolation or weekly target judgments.
- Return Sets, Volume and Tension, plus contributing Sessions and their measurements, consistent with [existing totals](../specs/2026-12-27-summarize-muscle-progress.md). Count each eligible set once per assigned muscle. Keep measured zero, unavailable inputs, quiet periods and no history distinguishable. Keep side results separate.
- No new formulas, trend scoring, target comparisons or changes to storage.

## Implementation

1. Reuse [period](../../../src/features/stats/period.ts) and [report](../../../src/features/stats/weekly-stats.ts) semantics including Session start, current definitions, muscle shares, loaded kg, tension percentages and side attribution. Skip planned work. Use local date arithmetic through daylight saving boundaries.
2. Group selected Sessions by calendar boundaries. Provide stable interval identities, actual covered dates and contributing Session IDs. Avoid scanning all history for every bucket. Keep very long or sparse ranges safe to browse.
3. Add mirrored Bun tests for six, seven, eight, 30, 90 and longer ranges, All time, leap days, daylight saving, empty data, gaps, unilateral and timed-only work, changed definitions and partial boundaries. Reconcile complete bucket sums to the selected report before rounding. Run under two time zones.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. This is a pure calculation. Verify its native presentation with the dependent chart story.

[Workflow](../README.md#progression-charts)
