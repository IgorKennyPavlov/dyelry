# Follow workout sequences

[Follow](../../../src/app/workouts/sequences/follow.ts) reconstructs measured order, pending results and the next position from the Session. [The runner](../../../src/app/workouts/sequences/run-sequence.tsx) opens details at entry points. [History](../../../src/app/workouts/sequences/group-history.tsx) retains group context after leaving the timer.

See the [full behavior](2026-12-31-compose-workouts-from-templates.md#follow-or-end-a-sequence) and the [combined review](../README.md#one-review-for-all-nine-stories).

## Verification

[Sequence tests](../../../tests/unit/app/workouts/sequences.test.ts) and Fold7 scenarios exercise resuming, pending entry and termination.
