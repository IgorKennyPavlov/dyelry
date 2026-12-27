# Show adjacent workout levels on wide screens

When I unfold my phone I can use the extra width to keep the parent list beside the item I'm working on. Folding it again should leave me exactly where I was.

## Direction

- Keep the regular one-level layout on the cover and other narrow windows. Show two adjacent levels only when both have room for readable text and usable controls. Use available space, including text scaling and insets, instead of device identity.
- Pair weekly Sessions with a selected workout, a workout's exercises with a selected exercise's sets, or the set list with the set editor. Apply the matching detail pairs to Templates. Highlight the parent selection with an inset rounded row.
- Keep the focused item primary. Use a single full-width timer in every posture. Preserve the same routes, Back behavior and unsaved-change protection. Leave additional wide Library and Progress layouts out of this workout story.

## Acceptance direction

- Fold or unfold while viewing, entering details or timing a set. The same record, draft, list position and actual start time survive. Resizing alone never starts a set, saves a record or confirms an action.
- Switching selection respects dirty drafts. Back returns one level. At insufficient width, the focused level takes the whole screen without clipped actions, duplicate headers or a leftover divider.

Builds on [Focus the screen on the set timer](../specs/2026-12-27-focus-set-timer.md) and [Enter and correct set details](../specs/2026-12-27-redesign-set-entry.md).

## Implementation

1. Start after the regular phone workout screens are verified. Inspect [workout routes](../../../src/features/workouts/workout-routes.ts) and [owner navigation](../specs/2026-12-07-make-back-navigation-predictable.md). Resolve active IDs from the existing route. Derive pane availability from measured usable width and font scale. Check threshold behavior under resizing.
2. Reuse [weekly Sessions](../../../src/features/workouts/session/session-list.tsx), [workout detail](../../../src/features/workouts/session.tsx), [exercise detail](../../../src/features/workouts/exercises/exercise.tsx) and [set entry](../../../src/features/workouts/sets/set-editor.tsx) as parent or focused content. Keep one owner for each draft and clock. Avoid mounting a second editable copy or changing route history to display a pane.
3. Preserve selections, filters, scroll and pending confirmations. Route a selection change through the same [draft guard](../../../src/global/hooks/use-editor-draft.ts) as leaving the editor. Let the [timer](../../../src/features/workouts/session/timer.tsx) take over both panes without reinitializing its interval.

## Verification

- On Fold7 cover and unfolded layouts, open a filtered Session, select an exercise and edit a set. Fold and unfold repeatedly with the keyboard up. Try changing the selected row, cancel discard, then save and verify one write and the correct parent. Repeat with a Template.
- Resize near the layout boundary, rotate and try split-screen with large text. Repeat during a running set and a Stop confirmation. Verify timer continuity, safe controls, Back, tab visibility and a correct narrow layout after folding.

Apply the [shared checks](../README.md#redesign-checks) to this story.
