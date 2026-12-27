# Inspect sets by muscle and exercise

I can see how much I trained, which movements contributed and which sets lack muscle data. I can explain a number without leaving the report to reconstruct it by hand.

## Direction

- Use a report selector for Sets by muscle group and Sets by exercise. Keep the period in view. Show Session and set totals, labeled counts and proportional bars. Keep current volume, tension, load exposure and left/right values accessible in muscle details.
- Search and sort by most sets, fewest sets or name. Open a muscle to see contributing movements and shares. Open an exercise to see contributing Sessions. Provide search in long breakdowns too.
- Show coverage and a way to review unassigned movements. Open the one Exercise Data editor from a movement. Progress has no assignment picker or independent edit form. Leave time-series charts and additional metrics for future work.

## Acceptance criteria

- Every eligible set appears once in the overall total and once under its exercise. A compound movement can contribute to several groups. Summing group counts cannot stand in for the overall count.
- Movements without metadata still appear by exercise. After editing a distribution, return to the same period, report and search position with refreshed values. Distinguish an empty period, missing assignments and no matches.

Builds on [Edit exercise data in one place](../specs/2026-12-27-redesign-exercise-data.md) and [Choose the reporting period in Progress](../specs/2026-12-27-choose-progress-period.md).

## Implementation

1. Use one in-range population from the [Progress period](../specs/2026-12-27-choose-progress-period.md). Extend [stats calculations](../../../src/features/stats/weekly-stats.ts) with exact-title and Session ID groupings before dropping unassigned movements. Aggregate repeated slots in the same Session. Preserve [metric and side semantics](../specs/2026-12-07-track-tension-time.md#progress-metrics), including set credit for a configured 0% share. Count a set with any configured share once for coverage.
2. Adapt [Stats](../../../src/features/stats/stats.tsx) and [result rows](../../../src/features/stats/stats-list-item.tsx). Keep report selection independent of period, search and sorting. Sort immediately. Search filters visible rows without changing period totals. Provide readable numbers and units independent of bar length or color.
3. Link a specific exercise or unassigned entry to [the shared editor](../../../src/features/exercise-data/exercise-data-editor.tsx). Restore the originating report on return, including canceled changes. If the last missing assignment is resolved, return to the refreshed report without a stale selection.

## Verification

- Check a two-muscle exercise, an explicit zero share, a missing distribution, a repeated title in one Session, both sides, a timed movement and a pending copy. Compare total sets, covered sets, group counts and existing metrics against hand-calculated fixtures.
- Check both breakdowns with 12 or more rows, ties, localized names, empty states and an active Session. Follow a shortcut, cancel, then edit shares and verify recalculation and return context.

Apply the [shared checks](../README.md#redesign-checks) to this task.
