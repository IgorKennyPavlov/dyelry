# Browse muscle metrics

1. Keep [Stats](../../../../../src/features/stats/stats.tsx) in charge of one period, report and selection. Reuse [PeriodSelector](../../../../../src/features/stats/period-selector.tsx). Give the overview a compact labeled entry to the existing [reports](../../../specs/2026-12-27-inspect-training-progress.md). Keep the selected dates on return. Remove max-relative bars without changing counts.
2. Use the summary from item 1, stable muscle IDs and localized names. Keep list state separate from report search. Reuse [search](../../../../../src/features/stats/report-search.tsx) and keyboard handling. Keep a single selection handler for row and future region taps. Make the selected detail visible even when the tapped row was far down the list.
3. Localize labels, units, selection and unavailable states in English and Russian. Round only for display, converting total seconds to minutes with two-digit seconds. Preserve per-side totals, coalescing equal sides as in [StatsListItem](../../../../../src/features/stats/stats-list-item.tsx). A timed-only muscle must still show tension.
4. Test formatting, search outside the initial rows, zero vs unavailable, stable selection, Back and period changes. Check that an Exercise Data edit refreshes the summary for the same period. Exercise a profile change, empty history, mixed movements, shifted periods and All time.

Run the [redesign checks](../../../README.md#redesign-checks), including paired Android captures from the same fixture, theme, period and screen size. Check 320 dp and Fold7 cover widths, large Russian text, keyboard, accessible names and returning from a long list.

[Story](../README.md)
