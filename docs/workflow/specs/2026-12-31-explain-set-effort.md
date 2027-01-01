# Explain the set effort scale

## Where to find the guide

The information action beside [Effort](../../../src/app/workouts/set-editor/effort-field.tsx) opens a read-only [guide](../../../src/app/workouts/set-editor/effort-guide.tsx). The editor remains mounted. The X beside the title stays visible while the guide scrolls. Tapping it or using Android Back returns to the current draft. Reading the guide cannot change the rating or save a result.

## What to explain

Estimate what you could do immediately with clean technique. Use extra reps at the same weight, the weight you could lift again for a heavy single or double, or extra time for a hold. These are examples for the lifter to judge.

| Effort | Remaining | After 8 reps | After a 100 kg single |
| --- | --- | --- | --- |
| Like nothing | At least 100% | 8 or more | 100 kg or more |
| Easy | About 75% | 6 | 75 kg |
| Ok | About 50% | 4 | 50 kg |
| Hard | 0-25% | 0-2 | 0-25 kg |

A clean last rep with nothing left is Hard. A missed rep or a breakdown in technique is Failed. For a single, enter 1 if the rep was completed with poor form and 0 if it was missed. Missing a planned target alone does not determine effort. After a 60-second hold, an estimated 30 seconds left is 50% (Ok).

The clock still counts on a missed attempt. At 0 reps volume is zero. Time under tension uses the measured duration, the current Movement tension percentage and the muscle share. A 5-second attempt at 75% tension and 80% pecs contributes 3 seconds to pecs. [Max weight](2026-12-27-calculate-exercise-trends.md) skips a missed rep. A completed single marked Failed counts toward Max weight and volume.

The guide and selector share the five existing rating values, order and colors. The selector keeps its checkmark. An effort target stays separate from the actual rating, which still defaults to Ok.

## Verification

The [input tests](../../../tests/unit/shared/schemas.test.ts) and [workload tests](../../../tests/unit/app/progress/report/workload.test.ts) cover both Failed singles. The [effort flow](../../../tests/e2e/flows.ts) opens and closes help on an untouched set and a changed draft, checks that Close stays beside the title after scrolling, then verifies the saved reps and rating. Fold7 captures cover English, Russian, large text and the bottom of the scrollable guide.

[Workout implementation order](../README.md#workout-implementation-order)
