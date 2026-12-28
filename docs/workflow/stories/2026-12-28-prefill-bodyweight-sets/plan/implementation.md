# Prefill bodyweight sets

## Implementation

1. Extend the [lookup](../../../../../src/features/workouts/sets/set-prefill.ts) to select independent sources. Keep the adjustment kind and amount together. Use completed, non-planned sets ending by the target start. Exclude the target by Session, exercise and set identity. Select by timestamps even when slots or imports are out of order.
2. Reuse draft ownership in the [editor](../../../../../src/features/workouts/sets/set-editor.tsx). Distinguish untouched, edited and cleared fields. Keep template editing free of history lookups. Identify the origin of suggestions when one comes from this Session and another from an older one.
3. Preserve the [existing preference](../../../../../src/features/settings/prefill-preference.ts), ordinary set lookup and side rules. Save validates the resolved draft and leaves manual entries intact on a failed write.

## Verification

- Extend [prefill tests](../../../../../tests/unit/features/workouts/sets/set-prefill.test.ts) with the two-source example, side changes, latest plain set, no prior weight, a set from a Template, old numbers, future sets, reused IDs, profiles and disabled prefill.
- On Android, switch exercises, override one value, change side, clear the other, discard, reopen and Save. Repeat with prefill disabled and a timed Template copy.

[Story](../README.md)
