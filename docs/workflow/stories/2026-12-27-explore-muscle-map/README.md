# Explore the muscle map

I want to see the front and back of the body together and tap a muscle to inspect it. When a region is small, I can choose the same muscle from the list below.

## Scope and acceptance

- Show the map only for exactly seven consecutive local dates, including shifted weeks and seven-day custom ranges. For all other periods, including All time, the list follows the controls directly. Keep the totals, details and longer-period averages available. Other charts need a separate design discussion.
- Use the [approved figure geometry](../../assets/progress-muscles.svg). Keep the silhouette, muscle boundaries, striations, guides and front/back orientation. The reference uses illustrative colors. Use actual theme tokens and a neutral fill until target status is available.
- Both views share the same 19 stable muscle IDs as the list. Mirrored and repeated regions for a muscle open the same detail. Draw a clear outline on all matching regions without obscuring the strokes inside them.
- Changing the selection, metric, period or theme never loses a striation or accumulates an outline. Taps on background and guide strokes do not choose a different muscle. Searching the list does not change the figures' data.
- Keep both figures visible above the list on a regular phone. Provide an equivalent, labeled, easily tapped row for every group. Keep the existing period and metric controls within reach.

Requires item 2 in the [Progress redesign](../../README.md#progress-redesign). Target colors follow in item 5.

[Implementation plan](plan/implementation.md)
