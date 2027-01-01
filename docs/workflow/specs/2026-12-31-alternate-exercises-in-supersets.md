# Alternate Exercises in supersets

## Prepare one round

Open [Add superset](../../../src/app/workouts/sequences/superset-editor-screen.tsx) beside Add exercise in a Template. Start with two rows and two rounds. Require at least two rows and one whole round. A row names a Movement and can include one or more stages. Choose the performed side during recording.

[Movement autocomplete](../../../src/app/use-movement-names.ts) offers saved names and names from Sessions, Templates and Programs. A weight button beside each ordinary name opens targets for that position. Its accessible name includes the position and Movement. Entering a name enables the button. Saved targets appear underneath. A nested drop set shows the number of stages and expands to individual weight buttons.

[Expansion](../../../src/app/workouts/sequences/superset.ts) creates one new Exercise per exact title in this superset. Repeated rows reuse that Exercise and keep their own positions. Existing Exercises, even warm-ups with the same name, stay separate. Each copy gets independent sets and target values. Extra stages form a nested drop group per row and round.

## Enter results between rounds

The default is one sequence and one outer group, with an entry point after each round. The [constructor](2026-12-31-compose-workouts-from-templates.md#three-independent-choices) can change these independently. Review outstanding entries in performed order across Exercises. The editor shows round and position. Saving a result retains the original targets. Resuming never starts the next timer automatically.

## Interruption and removal

[End sequence](2026-12-31-compose-workouts-from-templates.md#follow-or-end-a-sequence) releases the unused plan. Removing an Exercise preserves the relative order, round context and recorded data of the others. The [shared group rules](2026-12-31-compose-workouts-from-templates.md#groups-after-removal-or-an-early-finish) apply to inner and outer groups.

## Rest between sets

The next Start ends rest even when the Movement changes. A later planned rest cannot extend it. The [cue rules](2026-12-28-share-training-programs.md#rest-between-sets) follow the actual interval.

## Verification

[Superset tests](../../../tests/unit/app/workouts/superset.test.ts) cover repeated names, stage expansion, grouping and result entry. The Fold7 trial alternates two Movements with an interruption and checks both records at round end.

[Workout implementation order](../README.md#workout-implementation-order)
