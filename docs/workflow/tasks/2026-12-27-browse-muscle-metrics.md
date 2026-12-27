# Browse muscle metrics

I want to choose a measure once and open any muscle without hunting through a stack of expanded reports.

## Scope and acceptance

- Start Progress with the current period selector, then Sets, Volume and Tension in a compact row. Start with Sets. Changing the metric keeps the period and selected muscle. Avoid the old bars scaled to the largest set count.
- Show a searchable list of all muscles with localized names and the selected period total. A short initial list may expand to all 19. Search always covers the full list. Zero activity, unavailable values and no matches must be distinguishable.
- A row opens one focused detail with all three totals and weekly averages for longer bounded periods. Display estimated tension in minutes and seconds, with no clock wrap. Preserve side labels whenever values differ. Close or Back returns to the same list state.
- Keep existing exercise, coverage and workload reports reachable as secondary content. Keep their search, sorting, contributing rows and return path to the single Exercise Data editor. Keep the new detail focused on the three measures. No extra editor or trend chart.

Requires item 1 in the [Progress redesign](../README.md#progress-redesign).

## Implementation and validation

1. Keep [Stats](../../../src/features/stats/stats.tsx) in charge of one period, report and selection. Reuse [PeriodSelector](../../../src/features/stats/period-selector.tsx). Give the overview a compact labeled entry to the existing [reports](../specs/2026-12-27-inspect-training-progress.md). Keep the selected dates on return. Remove max-relative bars without changing counts.
2. Use the summary from item 1, stable muscle IDs and localized names. Keep list state separate from report search. Reuse [search](../../../src/features/stats/report-search.tsx) and keyboard handling. Keep a single selection handler for row and future region taps. Make the selected detail visible even when the tapped row was far down the list.
3. Localize labels, units, selection and unavailable states in English and Russian. Round only for display, converting total seconds to minutes with two-digit seconds. Preserve per-side totals, coalescing equal sides as in [StatsListItem](../../../src/features/stats/stats-list-item.tsx). A timed-only muscle must still show tension.
4. Test formatting, search outside the initial rows, zero vs unavailable, stable selection, Back and period changes. Check that an Exercise Data edit refreshes the summary for the same period. Exercise a profile change, empty history, mixed movements, shifted periods and All time.

Run the [redesign checks](../README.md#redesign-checks), including paired Android captures from the same fixture, theme, period and screen size. Check 320 dp and Fold7 cover widths, large Russian text, keyboard, accessible names and returning from a long list.
