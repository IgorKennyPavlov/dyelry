# Plan bodyweight sets

## Implementation

1. Use the [set editor](../../2026-12-28-log-bodyweight-sets/README.md) in Template mode for planned loads. Define the planned fields once for both [copy to Template](../../../../../src/features/workouts/copy-to-template.ts) and [copy to Session](../../../../../src/features/workouts/copy-template-to-session.ts). Both currently select fields explicitly.
2. Keep planned inputs distinct from actual measurements after Start clears the planned marker. Check how a plan behaves when Exercise Data has changed or is unavailable. Require a deliberate correction for incompatible representations.
3. Keep copied measurements, timestamps, effort and comments out of fresh plans unless already part of the agreed copy contract. Retain regular weight, reps, side and unique IDs.

## Verification

- Extend [copy coverage](../../../../../tests/unit/features/workouts/copy-to-template.test.ts) for both directions, duplicates, plain versus unspecified plans, mixed formats, timed sets and import round trips.
- On Android, create a Session from a Template, start the second set first, stop, enter today's weight and change the adjustment. Check that the other planned sets remain pending and the original Template is intact.

[Story](../README.md) | [Open questions](../questions.md)
