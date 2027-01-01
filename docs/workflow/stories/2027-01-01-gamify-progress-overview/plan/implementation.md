# Build the Progress overview

The [comparison and XP decisions](../questions.md) determine the rules in steps 1 and 2. Keep the release small enough to verify with one synthetic profile in English and Russian.

## 1. Establish the evidence

- Extend [Progress](../../../../../src/app/progress/progress-screen.tsx) with an Overview sibling beside Muscles and Exercises. Keep the training data with the [provider](../../../../../src/app/progress/progress-provider.tsx). Reuse [local date ranges](../../../../../src/app/progress/period/period.ts) and shift by the exact number of calendar dates, including across DST. Preserve the shared period of the two existing reports and show both comparison ranges.
- Put pure comparison helpers under the Overview owner. Read recorded Sessions and Movement settings from the active profile. Reuse [effective load](../../../../../src/shared/body-load.ts) and [completed time](../../../../../src/shared/helpers.ts). Key contributing sets by Session, Exercise occurrence and set ID. Never count plans, running timers or missing results as completed lifts.
- Return per-movement evidence with separate side readings, reasons a value was omitted and references to contributing sets. Use actual intervening timestamps within the Session. Interleaved work, unresolved timing and sequence transitions need explicit coverage. Never treat prescribed rest as measured rest.
- Keep failed attempts visible. A zero-rep attempt cannot raise Max weight or volume. Keep its recorded time under the existing [Tension rules](../../../specs/2026-12-07-track-tension-time.md#progress-metrics). Compare rep work with rep work and holds with holds. Show unavailable changes for missing or zero baselines.

## 2. Explain the answer

- Apply the agreed comparison rules to comparable Sessions and then to movements. Avoid weighing an exercise more heavily just because it has more sets or two sides. Keep coverage visible and separate attendance from performance. Use one calculation for the summary, expanded evidence and [export](../../2027-01-01-share-progress-reports/README.md).
- Give each verdict a reason in plain language. Show movement, units, both values and meaningful percentages. Prefer a short list of changes with a way to browse or search the full list. Tapping a row should explain the comparison without requiring the lifter to reconstruct it from two charts.
- Reuse the [figure](../../../../../src/app/progress/muscles/muscle-map/muscle-map.tsx) with a distinct legend and text alternatives. The existing weekly goal colors retain their meaning on Muscles. Missing assignments leave a lift in the list. Keep experience derived from the current profile and separate from the selected performance period.

## 3. Verify before release

- Test the [worked examples](../README.md#review-examples), fewer sets, different rest and effort, sparse history, contradictory sides, repeated IDs, incomplete bodyweight and timed holds. Verify XP after multiple Sessions on one day, a break, corrections, restore and a profile switch.
- Preserve searches, scroll position and selection across detail navigation. Update [Android checks](../../../../../tests/e2e/flows.ts) that currently assume Muscles opens first. Check all three destinations and the original weekly map.
- Run the [redesign checks](../../../README.md#redesign-checks), including before and after images on disposable Fold7 API 36 profiles at 411 dp and 320 dp with enlarged text. Verify both languages, light and dark themes, empty and partial results, long names and accessible labels.
