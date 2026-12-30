# Explain the set effort scale

## Implementation

1. Add a labeled info button alongside the heading in [EffortField](../../../../../src/app/workouts/set-editor/effort-field.tsx). Give it a separate 48 dp touch target and keep the existing radio buttons and their handlers intact.
2. Keep sheet visibility local to the field. Put the guide in a private component beside it. Use the [existing modal pattern](../../../../../src/app/components/load-warning.tsx) with a bottom-aligned, safe-area-aware sheet, a visible close button, scrollable content and Android Back support. Return focus to the trigger on dismissal. Keep the [editor](../../../../../src/app/workouts/set-editor/set-editor.tsx) mounted throughout.
3. Reuse the [effort order and labels](../../../../../src/shared/constants.ts) and [color roles](../../../../../src/app/workouts/effort-styles.ts). Present short descriptions under their labels, followed by the examples from the [story](../README.md#what-to-explain). Localize the guide and accessibility labels in [English](../../../../../src/shared/i18n/en-US.json) and [Russian](../../../../../src/shared/i18n/ru-RU.json). Keep descriptive rows distinct from selectable controls.

## Verification

- Extend the [Android flows](../../../../../tests/e2e/flows.ts) with a disposable set. Select Hard, edit a value, open help, dismiss with Back and verify the draft and selection. Reopen help, close with the button, save and verify the result. Check an untouched draft separately for the Ok default and clean Back behavior.
- Check a heavy single, a timed hold and a saved Failed set. Confirm that help never changes the measured interval, pauses rest, clears a field or saves the draft.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check both locales, enlarged text, Light, Dark, System, keyboard visibility and TalkBack focus. Capture the editor before and after and the open sheet. Record iOS checks when available.

[Story](../README.md)
