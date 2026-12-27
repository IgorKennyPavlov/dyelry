# Show adjacent workout levels on wide screens

When I unfold my phone I can use the extra width to keep the parent list beside the item I'm working on. Folding it again should leave me exactly where I was.

## Direction

- Keep the regular one-level layout on the cover and other narrow windows. Show two adjacent levels only when both have room for readable text and usable controls. Use available space, including text scaling and insets, instead of device identity.
- Pair weekly Sessions with a selected workout, a workout's exercises with a selected exercise's sets, or the set list with the set editor. Apply the matching detail pairs to Templates. Highlight the parent selection with an inset rounded row.
- Keep the focused item primary. Use a single full-width timer in every posture. Preserve the same routes, Back behavior and unsaved-change protection. Leave additional wide Library and Progress layouts out of this workout story.

## Acceptance direction

- Fold or unfold while viewing, entering details or timing a set. The same record, draft, list position and actual start time survive. Resizing alone never starts a set, saves a record or confirms an action.
- Switching selection respects dirty drafts. Back returns one level. At insufficient width, the focused level takes the whole screen without clipped actions, duplicate headers or a leftover divider.

Builds on [Focus the screen on the set timer](../../specs/2026-12-27-focus-set-timer.md) and [Enter and correct set details](../../specs/2026-12-27-redesign-set-entry.md).

[Implementation plan](plan/implementation.md) | [Redesign sequence](../../README.md#redesign-stories)
