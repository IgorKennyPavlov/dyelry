# Configure bodyweight exercises

## Implementation

1. Use the [load contract](../../2026-12-28-track-bodyweight-loads/README.md) to initialize the checkbox in the [editor](../../../../../src/features/exercise-data/exercise-data-editor.tsx). Use the existing TanStack Form controls and validate enabled input at Save in the [schemas](../../../../../src/global/schemas.ts).
2. Handle decimal commas and points. Recommend a positive percentage up to 100 for new entries. Preserve older out-of-range data until the user edits that setting. Express the off state unambiguously without maintaining two sources of truth.
3. Localize the checkbox, field, validation and historical impact in English and Russian. Keep Library and Progress shortcuts routing to this editor.

## Verification

- Cover absent, null, zero, fractional, 100 and out-of-range legacy rates. Check hidden input, a cleared enabled field, repeated toggles and a save of unrelated fields.
- On Android, verify the three examples, timed and unilateral combinations, failed writes and reopening from both entry points. Compare existing Session and Template records before and after.

[Story](../README.md)
