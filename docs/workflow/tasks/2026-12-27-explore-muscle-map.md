# Explore the muscle map

I want to see the front and back of the body together and tap a muscle to inspect it. When a region is small, I can choose the same muscle from the list below.

## Scope and acceptance

- Show the map only for exactly seven consecutive local dates, including shifted weeks and seven-day custom ranges. For all other periods, including All time, the list follows the controls directly. Keep the totals, details and longer-period averages available. Other charts need a separate design discussion.
- Use the [approved figure geometry](../assets/progress-muscles.svg). Keep the silhouette, muscle boundaries, striations, guides and front/back orientation. The reference uses illustrative colors. Use actual theme tokens and a neutral fill until target status is available.
- Both views share the same 19 stable muscle IDs as the list. Mirrored and repeated regions for a muscle open the same detail. Draw a clear outline on all matching regions without obscuring the strokes inside them.
- Changing the selection, metric, period or theme never loses a striation or accumulates an outline. Taps on background and guide strokes do not choose a different muscle. Searching the list does not change the figures' data.
- Keep both figures visible above the list on a regular phone. Provide an equivalent, labeled, easily tapped row for every group. Keep the existing period and metric controls within reach.

Requires item 2 in the [Progress redesign](../README.md#progress-redesign). Target colors follow in item 5.

## Implementation and verification

1. Adapt the [vector reference](../assets/progress-muscles.svg) into typed paths and feature-owned components in [stats](../../../src/features/stats/). Use installed `react-native-svg`. The reference identifies each region by muscle key. Keep geometry independent of colors, translations and reporting data. Avoid WebViews, network assets and raster hit maps.
2. Use the same local date count as the [summary](../specs/2026-12-27-summarize-muscle-progress.md) to show the map only for seven dates. Preserve anatomical side identity across front and back for later comparisons. Use the shared list selection and detail from item 2. Reuse each half with a mirrored transform. Keep thin strokes and a separate unfilled selection outline above the original fills. Decorative layers must pass touches through. Use theme colors for light, dark and system appearance.
3. Allow direct selection even if a list filter currently hides the muscle. Closing restores the prior query, expansion and list position. Use accessible names and selected states on the list without requiring assistive technology to navigate every small path.
4. Test region coverage against [Muscles](../../../src/global/constants.ts), including IDs present on both views. On the Fold7 cover and 320 dp emulator compare front and rear taps, left and right taps and list results. Repeatedly select Pecs, Lats, Hamstrings and Obliques, change dates and metrics, then compare outlines and striations with the initial capture. Check custom ranges of six, seven and eight dates, shifted weeks, longer presets and All time. Check large text, restored state and no history.

Run the [redesign checks](../README.md#redesign-checks) with paired captures. Keep the reference with the spec when promoting this story.
