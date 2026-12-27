# Open questions

## How should unequal sides appear?

The [current report](../../specs/2026-12-07-track-tension-time.md#progress-metrics) can show different left and right values for volume and tension. One side can be above the weekly range while the other is below. Summing both would also double bilateral work.

**Proposal for review**

Compare each available side with the same muscle target. Color each anatomical side separately, taking care that front and rear views reverse screen position. Show both labeled results when they differ, including a missing side. Keep a single detail and editor for the muscle. Sets keep their existing single count.

## Which periods should receive weekly comparisons?

A three-day custom range can look low simply because it is short. All time has no explicit first date, so its average depends on how much history is available.

**Proposal for review**

For fewer than seven dates and All time, show actual totals and the configured target, with a neutral map and a short explanation that comparison needs a bounded period of at least seven days. Keep the target editable. Compare every bounded range of seven days or more, including shifted and custom dates.

[Story](README.md) | [Implementation plan](plan/implementation.md)
