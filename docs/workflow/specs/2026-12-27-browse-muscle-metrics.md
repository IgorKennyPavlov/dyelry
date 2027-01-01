# Browse muscle metrics

[Progress](../../../src/app/progress/progress-provider.tsx) shares one [period](2026-12-27-choose-progress-period.md) and report across [Muscles and Exercises](2026-12-27-organize-progress-navigation.md). Saving Exercise Data refreshes both from the current profile's sessions and exercise definitions.

The [overview](../../../src/app/progress/muscles/muscle-overview.tsx) starts on Sets. Sets, Volume, Tension and Load exposure change the displayed period total while preserving the dates and selected muscle. Search covers all 19 localized names. Rows default to descending set count with localized name as the tie breaker. Users can also sort by ascending count or name. Empty history, zero work, unavailable measures and no search matches have distinct displays.

A muscle ID opens one scrollable [detail](../../../src/app/progress/muscles/muscle-detail/muscle-detail-screen.tsx) with all four [totals and weekly averages](2026-12-27-summarize-muscle-progress.md). Back reveals the mounted list with its query and scroll position. [Formatting](../../../src/app/progress/report/metric.ts) combines equal sides and labels unequal sides. The overview rounds tension to whole seconds for minutes and seconds. Detail totals show seconds with up to two decimal places per side.

[Detailed reports](2026-12-27-inspect-training-progress.md) retain independent search, sorting, coverage, contributing rows and the Exercise Data return path. Counts appear without relative bars.

## Verification

[Metric tests](../../../tests/unit/app/progress/report/metric.test.ts) cover side labels, zero, unavailable work, minute rollover and localized search. The implementation passed all 230 tests and local checks.

Android 36 review compared the same light fixture on the Fold7 cover before and after. Checks included unequal biceps loads and times, timed-only obliques, a 30-day total of 3:45 averaging 0:53 per week, shifted dates and All time. Review also covered keyboard search, scroll restoration, Back, switching to an empty profile, refreshing both views after editing Bench press, and dark Russian at 320 dp with 1.3 font scale. iOS was untested.

[Progress redesign](../README.md#progress-redesign)
