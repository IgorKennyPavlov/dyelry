# Chart muscle progress

Requires items 2, 3 and 4 in the [implementation order](../../../README.md#progression-charts).

1. Integrate the [calendar series](../../../README.md#progression-charts) into the focused muscle view. Reuse the chart controls from exercise progress and the selected metric shared with the overview. Use a zero baseline, distinguish partial bars and keep every interval inspectable.
2. Preserve target editing, profile isolation, date navigation, localized values, the existing full-period breakdown and the keyboard return path. Keep the detail legible at narrow widths.
3. Test selection, empty and missing data, mixed side readings and partial buckets. On Android move from a map region to 30, 90 and All time and back, test custom and shifted periods, change metrics, inspect contributors, return to search and verify figures after an Exercise Data edit.

## Verification

Run the focused tests, `bun run check`, `bun test`, `git diff --check` and the local documentation link check. Follow the [phone checks](../../../README.md#redesign-checks) with matched before and after captures on the Fold7 cover and a narrow Android layout. Use disposable fixtures, both languages and themes, large text and accessibility labels. Record iOS coverage when available.

[Story](../README.md)
