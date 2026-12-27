# Compare muscle targets

I want to see which muscles are below, within or above the weekly range I chose for the current metric.

## Scope and acceptance

- Use one comparison for the figures, list and selected detail. Below is blue with a downward triangle, in range green with a circle, above orange with an upward triangle and no target neutral with a square. Include a compact legend, accessible labels and a clear selection outline.
- Compare the selected measure with its own inclusive range. Compare actual totals only for seven local dates, including shifted weeks and custom ranges. Hide the map, legend and comparison states for all other periods. Keep totals, longer-period averages and weekly target editing available.
- Sets have a single count. For Volume and Tension compare each side separately against the same target. Show both labeled results when they differ, including a missing side. Color the anatomical left and right consistently across front and rear views. Keep one detail and one target per muscle and metric.
- No target carries no judgment. An unavailable measurement must never look like a missed goal. Show why volume is unavailable for timed-only work. Distinguish this from a measured zero. Keep status consistent after editing or removing a range, changing dates, correcting Exercise Data and switching profiles.
- Show a personal comparison only. Keep health recommendations and historical trends out of this work.

Requires items 3 and [4](../specs/2026-12-27-edit-weekly-muscle-targets.md) in the [Progress redesign](../README.md#progress-redesign).

## Implementation plan

1. Reuse the map's seven-date condition. Compare the single set count or each side independently against one range in a tested function under [stats](../../../src/features/stats/). Consume the summary from item 1 and the selected profile's saved range. Separate unavailable measurements, no target and periods without comparison from below, in range and above.
2. Use raw values, including time in seconds. Classify both endpoints as in range. Round only for display and avoid an apparently contradictory boundary label. Keep the comparison independent of search and list order.
3. Give the [theme palettes](../../../src/global/styles/) semantic status colors. Use matching symbols and words for the legend, list and detail. Keep neutral and selected states legible in both themes. Recompute when the data, current period, target or active profile changes. Keep fills below striations and outlines.
4. Test exact endpoints, near-boundary totals, no target, zero logged work, absent rep volume, unfinished timing, side combinations and every period type. Verify a fixed fixture on Android by switching all three measures, crossing a boundary with a target edit, removing the target and returning from Exercise Data. Confirm the same result via row and region, including both orientations. For example, 60 seconds left and 150 seconds right against 90-120 seconds must show left below and right above. Anatomical left is screen right in the front view and screen left in the back view. Check the legend and all comparisons disappear outside seven dates.

Run the [redesign checks](../README.md#redesign-checks) with matched captures and inspect screen reader labels. Record final decisions and examples in the spec.
