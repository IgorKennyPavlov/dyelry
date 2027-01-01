# Construct workout sequences

The [constructor](../../../src/app/workouts/sequences/sequence-editor-screen.tsx) edits order, result entry and named group membership. [Validation](../../../src/shared/sequences.ts) rejects dangling references, repeated membership, incomplete final entry points and crossed groups. Partial copies retain surviving positions in order.

See the [full behavior](2026-12-31-compose-workouts-from-templates.md#three-independent-choices) and the [combined review](../README.md#one-review-for-all-nine-stories).

## Verification

[Sequence tests](../../../tests/unit/app/workouts/sequences.test.ts) exercise membership and remapping. Fold7 captures show all three modes.
