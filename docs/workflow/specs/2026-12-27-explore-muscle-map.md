# Explore the muscle map

[Progress](../../../src/features/stats/stats.tsx) shows the map above search only when the [period](../../../src/features/stats/period.ts) covers exactly seven local calendar dates, including shifted and custom ranges. The full map belongs to the overview. All time, other period lengths and individual muscle details omit it.

The [geometry](../../../src/features/stats/muscle-geometry.ts) follows the [approved SVG](../assets/progress-muscles.svg). The [map](../../../src/features/stats/muscle-map.tsx) mirrors each half, placing anatomical left on the viewer's right in front and left in back. Theme tokens provide weekly target fills. Guides, striations and selection outlines pass touches through.

Every region opens the same [detail](../../../src/features/stats/muscle-overview.tsx) as its labeled list row, even when search hides that row. The list provides accessible selection for all 19 groups. Back restores the filtered list and scroll position, with the selected muscle outlined on the overview map.

## Verification

- Bun checks and 231 tests passed, including [region coverage](../../../tests/unit/features/stats/muscle-geometry.test.ts). Review matched all 55 paths to the reference.
- Paired Android 36 Fold7 cover and 320 dp captures confirmed all three readings above system navigation, including dark Russian at 1.3x text. Repeated selections restored identical pixels.
- Review covered mirrored and front/back taps, list selection, filtered results and Back, guides and background, metric changes, empty history, custom ranges of six, seven and eight dates, shifted weeks, 30 days and All time. iOS was untested.
