# Organize Progress navigation

1. Rework [Stats](../../../../../src/features/stats/stats.tsx), [MuscleOverview](../../../../../src/features/stats/muscle-overview.tsx) and [Reports](../../../../../src/features/stats/reports.tsx). Keep a single period owner, independent browse state and a focused detail for each subject. Reuse existing controls, localized names and themes.
2. Keep [breakdowns](../../../../../src/features/stats/breakdown.tsx) reachable, avoid duplicate totals and preserve the native editor return path. Check nested Back behavior for period dialogs, target drafts, the keyboard and the editor. Keep long lists searchable.
3. Check fresh and shifted weeks, custom six, seven and eight dates, All time, tab switches, a missing assignment fixed in the editor, return to a filtered list, empty periods and profile changes. Exercise the keyboard and large text with long names. Leave a clear insertion point in each focused detail for its later chart.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. Follow the [phone checks](../../../README.md#redesign-checks) with matched before and after captures on the Fold7 cover and a narrow Android layout. Use disposable fixtures, both languages and themes, large text and accessibility labels. Record iOS coverage when available.

[Story](../README.md)
