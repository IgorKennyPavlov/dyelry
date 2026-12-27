# Browse muscle metrics

[Stats](../../../src/features/stats/stats.tsx) shares one [period](2026-12-27-choose-progress-period.md) and report between the overview and [Reports](../../../src/features/stats/reports.tsx). Saving Exercise Data refreshes both from the current profile's sessions and exercise definitions.

The [overview](../../../src/features/stats/muscle-overview.tsx) starts on Sets. Sets, Volume and Tension change the displayed period total while preserving the dates and selected muscle. Search covers all 19 localized names. Rows sort by descending set count, then localized name. Empty history, zero work, unavailable measures and no search matches have distinct displays.

A muscle ID opens one scrollable detail with all three [totals and weekly averages](2026-12-27-summarize-muscle-progress.md). Close or Android Back reveals the mounted list with its query and scroll position. [Formatting](../../../src/features/stats/metric.ts) combines equal sides and labels unequal sides. Estimated tension rounds to whole seconds before splitting into unlimited minutes and two-digit seconds.

[Detailed reports](2026-12-27-inspect-training-progress.md) retain independent search, sorting, coverage, contributing rows and the Exercise Data return path. Counts appear without relative bars.

## Verification

[Metric tests](../../../tests/unit/features/stats/metric.test.ts) cover side labels, zero, unavailable work, minute rollover and localized search. The implementation passed all 230 tests and local checks.

Android 36 review compared the same light fixture on the Fold7 cover before and after. Checks included unequal biceps loads and times, timed-only obliques, a 30-day total of 3:45 averaging 0:53 per week, shifted dates and All time. Review also covered keyboard search, scroll restoration, Back, switching to an empty profile, refreshing both views after editing Bench press, and dark Russian at 320 dp with 1.3 font scale. iOS was untested.

[Progress redesign](../README.md#progress-redesign)
