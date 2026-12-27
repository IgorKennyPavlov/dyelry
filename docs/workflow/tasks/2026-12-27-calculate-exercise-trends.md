# Calculate exercise trends

I want to compare my performance at the same movement across Sessions, even if I change my rep count, load or number of sets.

## Acceptance

- Use the active profile's selected Sessions and the current tracking mode for the exact exercise title. Combine matching slots within a Session. Keep different Sessions on the same date separate, sorted chronologically with stable IDs. Exclude planned sets and include recorded work from the current Session.
- Both modes offer Max weight in logged kg. Reps adds Max set volume and Total volume in kg·reps. Use logged kg times reps for each set, before any muscle allocation. Time adds Max time and Total time from valid completed set durations, excluding rest. Use actual elapsed time, independent of estimated muscle tension.
- Return the set values and all tied maxima. Keep totals distinct from maxima. Exclude unavailable inputs only from measures that need them. Preserve measured zero, mark partial totals, and leave wholly unmeasured results unavailable. Distinguish left and right without adding them together or doubling unsided work.
- No new workout format, rep filter, predicted maximum or write to stored data.

## Implementation

1. Add a pure calculation under [stats](../../../src/features/stats) alongside [weekly stats](../../../src/features/stats/weekly-stats.ts). Reuse [period selection](../../../src/features/stats/period.ts), Session start and completed seconds from [helpers](../../../src/global/helpers.ts). Keep exercise measurements independent of muscle reports.
2. Group by Session ID, retain set IDs and recorded order and expose metric availability, extrema, totals and side labels to the chart. When a side is tracked, include unsided contributions on each applicable side as in Progress. Retain one result for unsided work. Keep precision until display.
3. Add mirrored Bun tests for repeated slots, same-date Sessions, active and planned sets, changes of tracking mode, missing load, missing reps, invalid time, zero, ties and unequal sides. For 85 x 4, 75 x 10 and 72.5 x 8 expect 85 kg, 750 and 1670 kg·reps. For holds of 24, 42 and 58 seconds expect 58 and 124 seconds.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. This is a pure calculation. Verify its native presentation with the dependent chart story.

[Workflow](../README.md#progression-charts)
