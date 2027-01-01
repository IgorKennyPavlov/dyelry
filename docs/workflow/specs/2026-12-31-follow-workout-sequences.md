# Follow workout sequences

[Follow](../../../src/app/workouts/sequences/follow.ts) reconstructs measured order, pending results and the next position from the Session. [The runner](../../../src/app/workouts/sequences/run-sequence-screen.tsx) opens details at entry points. [History](../../../src/app/workouts/sequences/group-history.tsx) retains group context after leaving the timer.

For multiple measured sets, [previous and next controls](../../../src/app/workouts/sequences/result-navigation.tsx) flank the sequence title and position in one row. The buttons match the width and minimum height of the weight and rep controls. Only the title shortens when space runs out. The round and stage remain visible. An endpoint disables the corresponding control. A single measured set needs only its caption.

See the [full behavior](2026-12-31-compose-workouts-from-templates.md#follow-or-end-a-sequence) and the [combined review](../README.md#one-review-for-all-nine-stories).

## Verification

[Sequence tests](../../../tests/unit/app/workouts/sequences.test.ts) and Fold7 scenarios exercise resuming, pending entry and termination.

The [workout header](../../../src/app/workouts/workout-detail/workout-list-header.tsx) and [exercise header](../../../src/app/workouts/exercise-detail/exercise-list-header.tsx) were checked with synthetic data at 411 dp in English and 320 dp in Russian with enlarged text. The Session showed guidance, expanded a recorded group and opened the next planned set. The Exercise opened recent results. The Template opened the existing sequence editor and the editors for new supersets and drop sets.
