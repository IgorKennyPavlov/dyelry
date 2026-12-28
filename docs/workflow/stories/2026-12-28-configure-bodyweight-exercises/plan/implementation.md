# Configure bodyweight exercises

## Implementation

1. Use the [load contract](../../2026-12-28-track-bodyweight-loads/README.md) to initialize the checkbox in the [editor](../../../../../src/features/exercise-data/exercise-data-editor.tsx). Use the existing TanStack Form controls and validate enabled input at Save in the [schemas](../../../../../src/global/schemas.ts).
2. Handle decimal commas and points. Recommend a positive percentage up to 100 for new entries. Preserve older out-of-range data until the user edits that setting. Express the off state unambiguously without maintaining two sources of truth.
3. Localize the checkbox, field, validation and historical impact in English and Russian. Keep Library and Progress shortcuts routing to this editor.
4. Preview the affected records using the shared load calculation. Before writing, recheck the active profile, exact title, saved percentage and affected records. If anything changed, refresh the preview and require fresh confirmation.
5. The [workout store](../../../../../src/store/persistent-store/create-workout-store.ts) writes one collection at a time. Coordinate the confirmed changes across Sessions and Exercise Data so a failure or restart cannot expose a partial conversion. Validate the replacements before writing and recover a consistent state before opening the profile. Leave Templates untouched.

## Verification

- Cover absent, null, zero, fractional, 100 and out-of-range legacy rates. Check hidden input, a cleared enabled field, repeated toggles and a save of unrelated fields.
- Test cancellation, stale previews, fractional loads, missing inputs, unchanged legacy weights, repeated exercise titles, other profiles and re-enabling tracking. Compare effective loads, volume and exposure before and after conversion with muscle shares unchanged.
- Simulate a failure or interruption at each file replacement. Reopen the profile and verify all collections agree. Round-trip converted records through ImpEx and verify that the removed inputs cannot reappear through prefill.
- On Android, verify the three examples, timed and unilateral combinations, failed writes and reopening from both entry points. Compare existing Session and Template records before and after.

[Story](../README.md)
