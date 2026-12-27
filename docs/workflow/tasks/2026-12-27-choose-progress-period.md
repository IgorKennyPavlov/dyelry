# Choose the reporting period in Progress

I want to check a week, a longer block or a specific date range without changing my workout history.

## Direction

- Put a single period selector at the top of Progress. Default to Last 7 days. Offer Last 30 days, Last 90 days, All time and a custom range. Show the actual dates for a shifted or custom window.
- Last 7 days includes today and the six previous local calendar dates, regardless of the time of day. Use the same rule for 30 and 90 days. Custom ranges include both selected dates.
- Step back and forward by the selected span. Prevent navigation into the future and disable irrelevant arrows for All time. Canceling a selection leaves the report unchanged.
- Include in-range active Sessions automatically. Keep the chosen period while switching reports, inspecting details and returning. Changing the report period must leave the Sessions week untouched.

## Acceptance criteria

- The selected range drives the entire report and can be changed even when there are no results. A one-day range works. Invalid dates cannot silently widen the selection.
- On a Sunday, Last 7 days includes every Session that started from Monday through Sunday. Checking again later on Sunday never drops a Monday workout. At local midnight the preset advances one date.
- Use the same Session start as the workout list. Undated Sessions and pending planned sets do not count. An eligible set in an active Session appears without a switch.

Builds on [Organize Sessions, Library and Progress](../specs/2026-12-27-organize-training-tabs.md).

## Implementation

1. Separate period calculation and Session selection from aggregation in [weekly stats](../../../src/features/stats/weekly-stats.ts). Inject the reference time for tests. Use [getSessionInterval](../../../src/global/helpers.ts) and filter whole Sessions, including those with unfinished final sets.
2. Compute the two local midnight boundaries once per range. For Last N days, start N - 1 calendar dates before today and end at the start of tomorrow. Include a Session when `from <= start && start < until`. Use the same comparison for custom and shifted periods. Shift by calendar dates to keep adjacent periods disjoint across daylight saving changes.
3. Give [Progress](../../../src/features/stats/stats.tsx) its own range state. Reuse suitable [date controls](../../../src/components/forms/date-picker.tsx). Keep draft dates separate until applied. Handle local date transitions, previous and next spans, an all-history range and the return from details.
4. Feed the selected Sessions into the existing [metric calculations](../specs/2026-12-07-track-tension-time.md#last-week-stats) without a second hard-coded cutoff. Preserve the current results presentation until the separate reports story.

## Verification

- Complement [stats tests](../../../tests/tension-time.test.ts) in the [period suite](../../../tests/unit/features/stats/period.test.ts) with exact boundaries, times either side, a one-day window, midnight, month and year changes, daylight saving, empty history, a pending first slot, an active Session and an unfinished final slot.
- With fixed data, compare morning and evening on the same date. Verify that the previous Sunday evening is excluded all day Sunday, Monday at midnight is included and the range advances at the next local midnight. Check 30 and 90 days against equivalent custom ranges.
- Verify presets, custom dates, cancel, shifts, disabled arrows and reset on Android. Check a return from another tab and compare the old and new seven-day results against the agreed rule.

Apply the [shared checks](../README.md#redesign-checks) to this story.

[Redesign sequence](../README.md#redesign-stories)
