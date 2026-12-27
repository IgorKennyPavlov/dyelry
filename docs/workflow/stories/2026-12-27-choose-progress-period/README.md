# Choose the reporting period in Progress

I want to check a week, a longer block or a specific date range without changing my workout history.

## Direction

- Put a single period selector at the top of Progress. Default to Last 7 days. Offer Last 30 days, Last 90 days, All time and a custom range. Show the actual dates for a shifted or custom window.
- Last 7 days includes today and the six previous local calendar dates, regardless of the time of day. Use the same rule for 30 and 90 days. Custom ranges include both selected dates.
- Step back and forward by the selected span. Prevent navigation into the future and disable irrelevant arrows for All time. Canceling a selection leaves the report unchanged.
- Include in-range active Sessions automatically. Keep the chosen period while switching reports, inspecting details and returning. Changing the report period must leave the Sessions week untouched.

## Acceptance direction

- The selected range drives the entire report and can be changed even when there are no results. A one-day range works. Invalid dates cannot silently widen the selection.
- On a Sunday, Last 7 days includes every Session that started from Monday through Sunday. Checking again later on Sunday never drops a Monday workout. At local midnight the preset advances one date.
- Use the same Session start as the workout list. Undated Sessions and pending planned sets do not count. An eligible set in an active Session appears without a switch.

Builds on [Organize Sessions, Library and Progress](../../tasks/2026-12-27-organize-training-tabs.md).

[Implementation plan](plan/implementation.md) | [Redesign sequence](../../README.md#redesign-stories)
