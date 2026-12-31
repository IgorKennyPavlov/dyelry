# Explain the set effort scale

## Where to find the guide

The information action beside [Effort](../../../src/app/workouts/set-editor/effort-field.tsx) opens a read-only [guide](../../../src/app/workouts/set-editor/effort-guide.tsx). The editor remains mounted. Close or Android Back returns to the current draft. Reading the guide cannot change the rating or save a result.

## What to explain

Estimate what you could have done without resting and with clean technique. After eight reps, the examples for Like nothing, Easy, Ok and Hard are about eight or more, six, four and one or two clean reps left. Failed covers an incomplete rep or a breakdown in technique. The examples for a single and a timed hold use the same scale. The lifter makes the judgment.

The guide and selector share the five existing rating values, order and colors. The selector keeps its checkmark. An effort target stays separate from the actual rating, which still defaults to Ok.

## Verification

The [effort flow](../../../tests/e2e/flows.ts) opens and closes help on an untouched set and a changed draft, then verifies the saved reps and rating. Fold7 captures cover English, Russian, large text and the bottom of the scrollable guide.

[Workout implementation order](../README.md#workout-implementation-order)
