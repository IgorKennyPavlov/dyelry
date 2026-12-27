# Browse and edit weekly sessions

## Implementation

1. Redesign [SessionList](../../../../../src/features/workouts/session/session-list.tsx) around [week selection](../../../../../src/global/hooks/use-selected-week.ts), [date input](../../../../../src/components/forms/date-picker.tsx) and [interval helpers](../../../../../src/global/helpers.ts). Keep undated sessions visible. Use one date control and account for its real height in the scrolling area.
2. Adapt the session path in [SessionListItem](../../../../../src/features/workouts/session-list-item.tsx) and the [shared editor](../../../../../src/features/workouts/session-editor.tsx). Preserve the distinct Template actions, optional fields, delete confirmation and the disabled copy state before a session exists.
3. Filter the selected week before rendering. Keep query, date and scroll local to the list and restore them on return. Use the existing route replace after creation and dismiss to the list after a successful update.

## Verification

- Move between weeks by swipe, arrow and date selection. Compare a blank session, an in-progress session, two unnamed sessions and a copied session started on its third exercise.
- Search a week with 12 sessions including duplicates and Russian names. Open and edit the matching record, clear search, then verify scroll, keyboard, copy and failed-write behavior. Smoke-test the shared Template editor.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
