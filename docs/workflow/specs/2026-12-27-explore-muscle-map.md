# Explore the muscle map

[Muscles](../../../src/app/progress/muscles/muscle-overview.tsx) displays a front and back map of the selected metric over the reporting period. The [Overview](2027-01-01-gamify-progress-overview/README.md) uses the same figure for XP. Each map uses the highest displayed value across both sides as the top of its color scale. The legend gives the metric and maximum. Unavailable values have a dashed outline. Zero has its own fill.

The [geometry](../../../src/app/progress/muscle-map/muscle-geometry.ts) follows the [approved SVG](../assets/progress-muscles.svg). The [map](../../../src/app/progress/muscle-map/muscle-map.tsx) mirrors each half, placing anatomical left on the viewer's right in front and left in back. Guides, striations and selection outlines pass touches through.

Every region opens the same [detail](../../../src/app/progress/muscles/muscle-detail/muscle-detail-screen.tsx) as its labeled list row, even when search hides that row. The list provides accessible selection for all 19 groups. Back restores the filtered list and scroll position, with the selected muscle outlined on the overview map.

## Verification

- Bun checks and 231 tests passed, including [region coverage](../../../tests/unit/app/progress/muscles/muscle-map/muscle-geometry.test.ts). Review matched all 55 paths to the reference.
- Paired Android 36 Fold7 cover and 320 dp captures confirmed all three readings above system navigation, including dark Russian at 1.3x text. Repeated selections restored identical pixels.
- Review covered mirrored and front/back taps, list selection, filtered results and Back, guides and background, metric changes, empty history, custom ranges of six, seven and eight dates, shifted weeks, 30 days and All time. iOS was untested.
