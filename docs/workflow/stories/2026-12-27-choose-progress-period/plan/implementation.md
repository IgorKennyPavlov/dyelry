# Choose the reporting period in Progress

## Implementation

1. Separate period calculation and Session selection from aggregation in [weekly stats](../../../../../src/features/stats/weekly-stats.ts). Inject the reference time for tests. Use [getSessionInterval](../../../../../src/global/helpers.ts) and filter whole Sessions, including those with unfinished final sets.
2. Compute the two local midnight boundaries once per range. For Last N days, start N - 1 calendar dates before today and end at the start of tomorrow. Include a Session when `from <= start && start < until`. Use the same comparison for custom and shifted periods. Shift by calendar dates to keep adjacent periods disjoint across daylight saving changes.
3. Give [Progress](../../../../../src/features/stats/stats.tsx) its own range state. Reuse suitable [date controls](../../../../../src/components/forms/date-picker.tsx). Keep draft dates separate until applied. Handle local date transitions, previous and next spans, an all-history range and the return from details.
4. Feed the selected Sessions into the existing [metric calculations](../../../specs/2026-12-07-track-tension-time.md#last-week-stats) without a second hard-coded cutoff. Preserve the current results presentation until the separate reports story.

## Verification

- Extend [stats tests](../../../../../tests/tension-time.test.ts) with exact boundaries, times either side, a one-day window, midnight, month and year changes, daylight saving, empty history, a pending first slot, an active Session and an unfinished final slot.
- With fixed data, compare morning and evening on the same date. Verify that the previous Sunday evening is excluded all day Sunday, Monday at midnight is included and the range advances at the next local midnight. Check 30 and 90 days against equivalent custom ranges.
- Verify presets, custom dates, cancel, shifts, disabled arrows and reset on Android. Check a return from another tab and compare the old and new seven-day results against the agreed rule.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
