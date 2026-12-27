# Explore the muscle map

1. Adapt the [vector reference](../../../assets/progress-muscles.svg) into typed paths and feature-owned components in [stats](../../../../../src/features/stats/). Use installed `react-native-svg`. The reference identifies each region by muscle key. Keep geometry independent of colors, translations and reporting data. Avoid WebViews, network assets and raster hit maps.
2. Use the same local date count as the [summary](../../../specs/2026-12-27-summarize-muscle-progress.md) to show the map only for seven dates. Preserve anatomical side identity across front and back for later comparisons. Use the shared list selection and detail from item 2. Reuse each half with a mirrored transform. Keep thin strokes and a separate unfilled selection outline above the original fills. Decorative layers must pass touches through. Use theme colors for light, dark and system appearance.
3. Allow direct selection even if a list filter currently hides the muscle. Closing restores the prior query, expansion and list position. Use accessible names and selected states on the list without requiring assistive technology to navigate every small path.
4. Test region coverage against [Muscles](../../../../../src/global/constants.ts), including IDs present on both views. On the Fold7 cover and 320 dp emulator compare front and rear taps, left and right taps and list results. Repeatedly select Pecs, Lats, Hamstrings and Obliques, change dates and metrics, then compare outlines and striations with the initial capture. Check custom ranges of six, seven and eight dates, shifted weeks, longer presets and All time. Check large text, restored state and no history.

Run the [redesign checks](../../../README.md#redesign-checks) with paired captures. Keep the reference with the spec when promoting this story.

[Story](../README.md)
