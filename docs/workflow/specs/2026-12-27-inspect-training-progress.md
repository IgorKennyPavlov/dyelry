# Inspect sets by muscle and exercise

In [Progress](2026-12-27-organize-progress-navigation.md), choose [Muscles](2026-12-27-browse-muscle-metrics.md) or [Exercises](../../../src/app/progress/exercises/exercise-overview.tsx). Exercises shows Sessions, sets and muscle coverage for the [selected period](2026-12-27-choose-progress-period.md). [Aggregation](../../../src/app/progress/report/workload.ts) counts each eligible set once overall and once by exact exercise title. Repeated slots combine by Session ID. Each configured muscle receives set credit, including 0% and legacy null shares. Both contribute zero to weighted metrics. Coverage counts each assigned set once across all groups.

The [search field](../../../src/shared/components/search-field.tsx) and [sort button](../../../src/app/progress/report/report-sort.tsx) share one row in Muscles and Exercises. The icon indicates the current order. Tap it to see the selected option and choose Most sets, Fewest sets or Name A-Z. [Search and sorting](../../../src/app/progress/report/rank-results.ts) filter and order results by count or localized name while preserving period totals.

Select a row to open its focused detail. A focused [breakdown](../../../src/app/progress/report/breakdown.tsx) shows contributing exercises, shares and [side metrics](2026-12-07-track-tension-time.md#progress-metrics) for a muscle, or contributing Sessions for an exercise. Breakdowns with more than ten rows offer search.

Unassigned exercises appear in the exercise report and missing coverage list. Tap a contributing exercise row or the muscle assignment row in an exercise breakdown to edit that exact title. Session rows remain read-only. The [Progress route](../../../src/app/progress/progress-stack.tsx) opens the [shared Exercise Data editor](2026-12-27-redesign-exercise-data.md). Returning preserves the period, search, sort and valid selection. Resolving the last missing assignment opens the Exercises list.

## Verification

- [Unit tests](../../../tests/unit/app/progress/report/rank-results.test.ts) cover repeated slots, exact titles, planned sets, zero and null shares, timed sets and side totals.
- General checks the Fold7 cover in Dark English and 320 dp Light Russian at 1.3 font scale. The active Session contributes to 139 eligible sets across 14 Sessions, with 137 covered. With the keyboard visible, searches find Cable fly among 12 contributors and Training among 14 Bench Sessions.
- General verifies that Bench press, Cable fly and Push-ups under Pecs each open the matching editor. Back restores the detail at its previous scroll position.
- Canceling Exercise Data for "Exercise / 7" preserves the missing breakdown. Saving Pecs at 0% covers the final two sets and returns to the Exercises list. Session and Template data stay identical. Pecs volume stays at 43292 and tension at 1064.7 seconds.
- General verifies timed and side metrics, count and name sorting, no matches, compact sorting and corrected Russian counts. Two additional sets bring the total to 141 in 15 Sessions. iOS and TalkBack audio remain unverified.
