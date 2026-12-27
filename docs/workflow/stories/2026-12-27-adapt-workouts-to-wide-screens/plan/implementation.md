# Show adjacent workout levels on wide screens

## Implementation

1. Start after the regular phone workout screens are verified. Inspect [workout routes](../../../../../src/features/workouts/workout-routes.ts) and [owner navigation](../../../specs/2026-12-07-make-back-navigation-predictable.md). Resolve active IDs from the existing route. Derive pane availability from measured usable width and font scale. Check threshold behavior under resizing.
2. Reuse [weekly Sessions](../../../../../src/features/workouts/session/session-list.tsx), [workout detail](../../../../../src/features/workouts/session.tsx), [exercise detail](../../../../../src/features/workouts/exercises/exercise.tsx) and [set entry](../../../../../src/features/workouts/sets/set-editor.tsx) as parent or focused content. Keep one owner for each draft and clock. Avoid mounting a second editable copy or changing route history to display a pane.
3. Preserve selections, filters, scroll and pending confirmations. Route a selection change through the same [draft guard](../../../../../src/global/hooks/use-editor-draft.ts) as leaving the editor. Let the [timer](../../../../../src/features/workouts/session/timer.tsx) take over both panes without reinitializing its interval.

## Verification

- On Fold7 cover and unfolded layouts, open a filtered Session, select an exercise and edit a set. Fold and unfold repeatedly with the keyboard up. Try changing the selected row, cancel discard, then save and verify one write and the correct parent. Repeat with a Template.
- Resize near the layout boundary, rotate and try split-screen with large text. Repeat during a running set and a Stop confirmation. Verify timer continuity, safe controls, Back, tab visibility and a correct narrow layout after folding.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
