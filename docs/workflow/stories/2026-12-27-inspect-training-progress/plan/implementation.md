# Inspect sets by muscle and exercise

## Implementation

1. Use one in-range population from the [Progress period](../../../specs/2026-12-27-choose-progress-period.md). Extend [stats calculations](../../../../../src/features/stats/weekly-stats.ts) with exact-title and Session ID groupings before dropping unassigned movements. Aggregate repeated slots in the same Session. Preserve [metric and side semantics](../../../specs/2026-12-07-track-tension-time.md#progress-metrics), including set credit for a configured 0% share. Count a set with any configured share once for coverage.
2. Adapt [Stats](../../../../../src/features/stats/stats.tsx) and [result rows](../../../../../src/features/stats/stats-list-item.tsx). Keep report selection independent of period, search and sorting. Sort immediately. Search filters visible rows without changing period totals. Provide readable numbers and units independent of bar length or color.
3. Link a specific exercise or unassigned entry to [the shared editor](../../../../../src/features/exercise-data/exercise-data-editor.tsx). Restore the originating report on return, including canceled changes. If the last missing assignment is resolved, return to the refreshed report without a stale selection.

## Verification

- Check a two-muscle exercise, an explicit zero share, a missing distribution, a repeated title in one Session, both sides, a timed movement and a pending copy. Compare total sets, covered sets, group counts and existing metrics against hand-calculated fixtures.
- Check both breakdowns with 12 or more rows, ties, localized names, empty states and an active Session. Follow a shortcut, cancel, then edit shares and verify recalculation and return context.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
