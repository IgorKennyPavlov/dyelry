# Record drop sets

## Preparing a drop set

The arrow beside Add set in a Template Exercise opens [Add drop set](../../../src/app/workouts/sequences/drop-set-editor-screen.tsx). The initial proposal has three stages. Keep at least two. A stage can have its own targets or stay blank. A plan may repeat or increase a weight. No rate of decrease is inferred.

[Saving](../../../src/app/workouts/sequences/drop.ts) appends ordinary sets in one new sequence and one named drop group. Earlier sets, including warm-ups, keep their positions outside the group. Only the last stage initially asks for details. The [sequence editor](2026-12-31-compose-workouts-from-templates.md#three-independent-choices) can change order, entry points and groups independently.

## Entering and correcting results

Each stage has a manual Start and Stop. Changing weights counts as rest. The next stage is ready after Stop. At an entry point, review performed stages in order and save each actual result separately. Targets remain available for comparison. History and Progress retain the individual measurements, including after ending early or dissolving a group.

## Verification

[Drop tests](../../../tests/unit/app/workouts/drop.test.ts) cover construction, validation and retained warm-ups. Fold7 scenarios use a three-stage plan, resume between stages, enter deferred results and inspect the recorded group.

[Workout implementation order](../README.md#workout-implementation-order)
