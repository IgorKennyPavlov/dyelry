# Compare muscle targets

[Progress](../../../src/app/progress/progress-screen.tsx) shows the map, legend and comparison labels only for seven local dates, including shifted weeks and custom ranges. Other periods keep totals, applicable averages and [weekly target editing](2026-12-27-edit-weekly-muscle-targets.md).

The [comparison](../../../src/app/progress/muscles/target-comparison.ts) uses the active profile's inclusive range for the muscle and metric. Sets use one count. Volume and Tension use one shared range for both sides. The [map](../../../src/app/progress/muscles/muscle-map/muscle-map.tsx) shows anatomical left on screen right in front and screen left in back. Striations and selection outlines overlay the fills.

The legend, rows and detail use a blue downward triangle for below, a green circle for in range, an orange upward triangle for above and a neutral square for no target. [Results](../../../src/app/progress/muscles/metric-result.tsx) label unequal sides separately. Missing measurements are unavailable, including the missing side of unilateral work. Detail explains why timed-only work lacks rep volume. Measured zero participates in comparison.

Classification uses totals before display rounding, with Tension in seconds. The tolerance for fractional sums is eight times Number.EPSILON times the absolute total, capped at 1e-9. [Formatting](../../../src/app/progress/report/metric.ts) adds a literal inequality when a missed endpoint and the actual amount format identically. For example, 59.9 seconds against 60-90 shows "<1:00". Changes to targets, profile, dates or Exercise Data refresh the results independently of list filtering.

## Verification

[Tests](../../../tests/unit/app/progress/muscles/target-comparison.test.ts) cover endpoints, fractional shares, localized markers, unavailable sides, mirroring, symbols and period eligibility. All 242 tests and local checks passed at [`3896766`](https://github.com/IgorKennyPavlov/dyelry/commit/66580c84cf5789eb55256155659fcecfc2e6cf3d "Same files at 66580c84cf").

Android 36 Fold7 cover captures covered English Light and Dark and Russian Dark at 320 dp with 1.3x text. In both views Lats Volume of 60 left and 120 right against 80-100 showed blue left and orange right. Tension of 45 and 30 seconds against 35-40 reversed the colors. Row and region selection agreed. Checks included accessibility labels, striations, repeated taps, an empty profile, timed-only volume, a shifted week and hidden comparisons for 30 days and All time.

Front Delts at 19.5 seconds showed "<0:20" with a 20-second minimum, then in range at 19 and no target after removal. Target edits preserved workout files. Editing Bench press distribution changed Pecs Volume from 1,826 to 630 and refreshed its color. Large Russian text required scrolling to see the legend and final metrics. iOS and spoken TalkBack were unverified.
