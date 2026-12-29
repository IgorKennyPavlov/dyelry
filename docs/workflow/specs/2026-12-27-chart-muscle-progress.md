# Chart muscle progress

[Muscle detail](../../../src/app/progress/muscles/muscle-detail/muscle-detail-screen.tsx) shares the overview's muscle, measure and reporting period. For seven local dates the map stays on the overview. Detail shows the weekly comparisons together. The metric switch in detail appears only when a trend chart has data. Other periods keep weekly targets editable and show full totals, applicable weekly averages, searchable exercise contributions and editor shortcuts. Target colors and comparisons apply only to the weekly view.

The [chart](../../../src/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-trend-chart.tsx) reads the [calendar series](2026-12-27-calculate-muscle-trends.md) for one muscle. It omits the plot when there is no history. Days, weeks and months show actual inclusive dates. Clipped intervals have an asterisk and a localized partial label.

- Tap a bar or use the localized interval arrows to inspect Sets, Volume or Tension. The latest interval opens first. Selection survives measure changes and recalculation for the same date bounds.
- The [visible window](../../../src/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-bars.ts) holds up to 11 intervals. Signed loads extend above and below zero. A dot marks rest, a cross marks missing data and a short bar marks measured zero. The legend describes visible symbols. Equal sides share a reading. If any visible sides differ, the plot pairs left and right bars.
- [Session contributions](../../../src/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-contributors.tsx) show the selected interval's titles, local timestamps and values. More than ten Sessions enable title and date search. Changing intervals clears the query. Filtering preserves totals.

## Verification

[Chart tests](../../../tests/unit/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-bars.test.ts) cover selection, hit positions, signed loads, side readings and localized search. All 262 tests, project checks, diff checks and local links passed.

Independent Android review on Fold7 covered English Light on the cover and Russian Dark at 320 dp with 1.3 font scale using synthetic data. Checks included map to 30 days, 90 days and All time, shifted six dates, the seven-date map and partial weeks over eight dates. Pecs showed 10 weekly sets and 4240 volume. Interval 2 of 5 stayed selected across measures and a Cable fly share edit from 90% to 50% that changed volume to 4144. October search narrowed 11 Sessions to Training 23 and cleared on interval change. Review also covered unequal and missing sides, zero versus rest, timed-only missing volume, empty history, localized numbers and accessibility labels. iOS and spoken TalkBack remain untested.
