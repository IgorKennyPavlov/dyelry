# Calculate exercise trends

1. Add a pure calculation under [stats](../../../../../src/features/stats) alongside [weekly stats](../../../../../src/features/stats/weekly-stats.ts). Reuse [period selection](../../../../../src/features/stats/period.ts), Session start and completed seconds from [helpers](../../../../../src/global/helpers.ts). Keep exercise measurements independent of muscle reports.
2. Group by Session ID, retain set IDs and recorded order and expose metric availability, extrema, totals and side labels to the chart. When a side is tracked, include unsided contributions on each applicable side as in Progress. Retain one result for unsided work. Keep precision until display.
3. Add mirrored Bun tests for repeated slots, same-date Sessions, active and planned sets, changes of tracking mode, missing load, missing reps, invalid time, zero, ties and unequal sides. For 85 x 4, 75 x 10 and 72.5 x 8 expect 85 kg, 750 and 1670 kg·reps. For holds of 24, 42 and 58 seconds expect 58 and 124 seconds.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. This is a pure calculation. Verify its native presentation with the dependent chart story.

[Story](../README.md)
