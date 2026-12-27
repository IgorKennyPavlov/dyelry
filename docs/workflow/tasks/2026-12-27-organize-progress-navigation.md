# Organize Progress navigation

I want to open a muscle or exercise directly in Progress and keep my place when returning.

## Acceptance

- Replace the Reports detour with Muscles and Exercises inside Progress. Open on Muscles and Last 7 days. Share the [period selector](../specs/2026-12-27-choose-progress-period.md) across lists and focused details. Keep the subject selected when changing dates, including an empty result.
- Show the [map and comparisons](../specs/2026-12-27-compare-muscle-targets.md) only for exactly seven local dates on Muscles. Map and row lead to the same detail. Retain metric selection, preview, all totals, applicable weekly averages, target editing and contributing exercises.
- Exercises opens a searchable list grouped by exact title with Session and set counts. A row opens one detail showing the contributing Sessions and assignment. Preserve [report functionality](../specs/2026-12-27-inspect-training-progress.md), including coverage, missing assignments, search, sorting, load exposure, shares, and shortcuts to the single Exercise Data editor.
- Back restores search, sort, valid selection and list position. Keep profile data isolated. Do not add charts or change calculations here.

## Implementation

1. Rework [Stats](../../../src/features/stats/stats.tsx), [MuscleOverview](../../../src/features/stats/muscle-overview.tsx) and [Reports](../../../src/features/stats/reports.tsx). Keep a single period owner, independent browse state and a focused detail for each subject. Reuse existing controls, localized names and themes.
2. Keep [breakdowns](../../../src/features/stats/breakdown.tsx) reachable, avoid duplicate totals and preserve the native editor return path. Check nested Back behavior for period dialogs, target drafts, the keyboard and the editor. Keep long lists searchable.
3. Check fresh and shifted weeks, custom six, seven and eight dates, All time, tab switches, a missing assignment fixed in the editor, return to a filtered list, empty periods and profile changes. Exercise the keyboard and large text with long names. Leave a clear insertion point in each focused detail for its later chart.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. Follow the [phone checks](../README.md#redesign-checks) with matched before and after captures on the Fold7 cover and a narrow Android layout. Use disposable fixtures, both languages and themes, large text and accessibility labels. Record iOS coverage when available.

[Workflow](../README.md#progression-charts)
