# Share a Progress calculation

Use the [scope and privacy decisions](../questions.md) to settle the fields and previews. Build the common export flow once. Add [Overview](../../2027-01-01-gamify-progress-overview/README.md) when its comparison results are available.

## 1. Capture the selection

- Give the reports a shared Share action. Read the scope from the open report, including its search results, time window and any selected movement, side, chart interval or measure. A resolved selection includes only records that contributed to it. Never export an entire Session object to represent one lift.
- Treat XP and the selected result as separate calculations. Sharing a lift must not pull in a lifetime of unrelated workouts to explain the XP bar. If the lifter chooses to share XP, preview the date scope and include qualifying dates and level rules. Include the volume and tension inputs, units, [weighting and cap](../../2027-01-01-gamify-progress-overview/plan/implementation.md#1-calculate-experience-from-the-active-profile) and daily bonus needed to reproduce XP. Show applied muscle percentages and coefficients in the privacy preview.
- For medal bonuses, show the [last successful refresh](../../2027-01-01-gamify-progress-overview/plan/implementation.md#4-refresh-medals) and report awards as of that date. Before the first refresh, mark medals as unchecked. Sharing never starts a scan. Preview dates, counts and point values separately. Omit unrelated set details.
- Freeze the selection for preview. Use the same results as the [exercise trend](../../../../../src/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trends.ts), [muscle trend](../../../../../src/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-trends.ts), [workload](../../../../../src/app/progress/report/workload.ts) and Overview. Preserve units, partial totals, gaps, ties and comparison baselines. Do not recalculate from rounded screen text.
- Use an explicit, versioned report format distinct from backup and Program JSON. Include calculation version, scope, source values, units, applied factors, rules and results. Map local references back to the correct input rows within the file. Explicitly select every exported field. Avoid serializing stores or copying arbitrary text into filenames.

## 2. Preview and share

- Render a legible picture with the period, subject, measure, units and result. Include comparison context or a chart where relevant. Try the installed react-native-svg PNG export on Android first. Check Cyrillic text, clipping, background, image dimensions and legibility on a small phone.
- Use the rendered PNG for the picture preview. Show a readable JSON summary, included fields and counts, and allow inspection of the actual content. Make sensitive fields apparent. Handle empty, incomplete and very long reports.
- Extend the [temporary share helper](../../../../../src/store/file-system.ts) to support image/png and application/json. Preserve existing backup and Program behavior. Confirm the active profile before opening the share sheet. If the selection or profile changes, discard the stale preview. Handle cancellation, failed writes, missing share services and cleanup without touching workout data.

## 3. Verify before release

- Recompute a rep result, a timed result, a weighted muscle contribution and a two-period comparison from exported inputs. Check a shared left/right lift, repeated set IDs, partial readings and bodyweight. Use distinctive synthetic notes, IDs and unrelated movements to prove excluded data is absent in both outputs. Reject report files in backup import.
- Reproduce XP from the exported rules and inputs for unassigned, partially boosted and capped Movements. Verify XP sharing before a first check, between checks and after a medal withdrawal. The preview and export must agree on the check date and bonus. Test all entry points and both formats, including the native share sheet, returning to the report and a simulated failure. Inspect the actual PNG and JSON files. Recheck backup, recovery and Program sharing.
- Follow the [redesign checks](../../../README.md#redesign-checks) on both Fold7 widths with disposable data. Keep the final Android trial and closed-track submission separate from the GitHub dependency review.
