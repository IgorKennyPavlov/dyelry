# Calculate muscle trends

1. Reuse [period](../../../../../src/features/stats/period.ts) and [report](../../../../../src/features/stats/weekly-stats.ts) semantics including Session start, current definitions, muscle shares, loaded kg, tension percentages and side attribution. Skip planned work. Use local date arithmetic through daylight saving boundaries.
2. Group selected Sessions by calendar boundaries. Provide stable interval identities, actual covered dates and contributing Session IDs. Avoid scanning all history for every bucket. Keep very long or sparse ranges safe to browse.
3. Add mirrored Bun tests for six, seven, eight, 30, 90 and longer ranges, All time, leap days, daylight saving, empty data, gaps, unilateral and timed-only work, changed definitions and partial boundaries. Reconcile complete bucket sums to the selected report before rounding. Run under two time zones.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. This is a pure calculation. Verify its native presentation with the dependent chart story.

[Story](../README.md)
