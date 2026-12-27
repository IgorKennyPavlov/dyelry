# Browse and edit weekly sessions

I can start a structured workout in a few taps without preparing a template or entering optional details. I can also find and correct an older session.

## Direction

- Keep the current week, previous and next controls, horizontal swipe and date picker. Show the range once. Use the row for the session name, date and duration when known. Provide a clear fallback for unnamed and undated sessions.
- Keep Add session within thumb reach. A row opens its exercises and a separate edit target opens title, comment, copy and delete actions. Keep the same structured Session and Template fields.
- Filter long weeks by session or exercise title. Distinguish an empty week from no matches. Clearing the filter preserves the week.

## Acceptance direction

- An untitled session can be created and opened without a template. Its first recorded set supplies its date, even when a planned workout starts out of order. No start means no invented date.
- An edit tap never also opens the detail. Canceling deletion, failed saves and Back with unsaved changes preserve the correct data and context.

Builds on [Organize Sessions, Library and Progress](../specs/2026-12-27-organize-training-tabs.md).


## Implementation

1. Redesign [SessionList](../../../src/features/workouts/session/session-list.tsx) around [week selection](../../../src/global/hooks/use-selected-week.ts), [date input](../../../src/components/forms/date-picker.tsx) and [interval helpers](../../../src/global/helpers.ts). Keep undated sessions visible. Use one date control and account for its real height in the scrolling area.
2. Adapt the session path in [SessionListItem](../../../src/features/workouts/session-list-item.tsx) and the [shared editor](../../../src/features/workouts/session-editor.tsx). Preserve the distinct Template actions, optional fields, delete confirmation and the disabled copy state before a session exists.
3. Filter the selected week before rendering. Keep query, date and scroll local to the list and restore them on return. Use the existing route replace after creation and dismiss to the list after a successful update.

## Verification

- Move between weeks by swipe, arrow and date selection. Compare a blank session, an in-progress session, two unnamed sessions and a copied session started on its third exercise.
- Search a week with 12 sessions including duplicates and Russian names. Open and edit the matching record, clear search, then verify scroll, keyboard, copy and failed-write behavior. Smoke-test the shared Template editor.

Apply the [shared checks](../README.md#redesign-checks) to this story.

## Validation

Bun checks and 196 tests passed, including local week boundaries and bilingual search. General verified failed Session writes, retry and canceled deletion on Android. Fold7 swipe and localized Template actions await retest.
