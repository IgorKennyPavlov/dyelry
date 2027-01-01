# Rename and merge Movements

## Scope

[Rename or merge](../../../src/app/library/exercises/rename-movement-screen.tsx) starts in Library > Movements. It changes every exact occurrence in this profile's Sessions, Templates and Programs. Changing a single Exercise inside a workout still changes only that occurrence.

An unused title moves the original definition. An existing title offers a merge. Each Exercise keeps its own ID and order, even if the destination is already present in the same workout. Results, notes and timestamps remain attached. History browsing combines the titles. Automatic prefill stays with its original Exercise.

## Choosing the resulting settings

The [comparison](../../../src/shared/movements.ts) distinguishes name-only saves and explicit defaults. A title remains independently saved if either input was saved. Two reference-only titles create no definition. With a single configuration or identical settings the merge starts from the available definition. For different settings, choose one whole configuration, then adjust individual fields with [the original values](../../../src/app/exercise-data-editor/original-values.tsx) in view. Missing values and zero remain distinct.

## Review before applying

Review the source and destination, occurrence counts, changed workouts and the effects of both original definitions. The [settings safeguards](2026-12-31-protect-movement-settings.md#protect-the-write) cover both titles. Cancel leaves both in place. A backup is the recovery option after merging.

## Implementation

[Program references](../../../src/shared/programs/requirements.ts) move with the title. When the names meet in one Program, an occurrence can retain its original recording requirements. Next, Taken and prescriptions survive. Creating a Session rechecks the chosen step against the resulting settings.

## Verification

[Movement tests](../../../tests/unit/shared/movements.test.ts), [Program tests](../../../tests/unit/shared/programs.test.ts) and the [interrupted merge](../../../tests/integration/workout-migration.test.ts) cover retention, repeated occurrences and rollback. The Fold7 scenario merges Bench press into Hold, reviews the discarded rep counts and checks preserved weights and renamed Template entries after restart.

[Workout implementation order](../README.md#workout-implementation-order)
