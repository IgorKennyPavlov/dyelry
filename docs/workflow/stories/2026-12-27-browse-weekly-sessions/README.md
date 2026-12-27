# Browse and edit weekly sessions

I can start a structured workout in a few taps without preparing a template or entering optional details. I can also find and correct an older session.

## Direction

- Keep the current week, previous and next controls, horizontal swipe and date picker. Show the range once. Use the row for the session name, date and duration when known. Provide a clear fallback for unnamed and undated sessions.
- Keep Add session within thumb reach. A row opens its exercises and a separate edit target opens title, comment, copy and delete actions. Keep the same structured Session and Template fields.
- Filter long weeks by session or exercise title. Distinguish an empty week from no matches. Clearing the filter preserves the week.

## Acceptance direction

- An untitled session can be created and opened without a template. Its first recorded set supplies its date, even when a planned workout starts out of order. No start means no invented date.
- An edit tap never also opens the detail. Canceling deletion, failed saves and Back with unsaved changes preserve the correct data and context.

Builds on [Organize Sessions, Library and Progress](../../tasks/2026-12-27-organize-training-tabs.md).

[Implementation plan](plan/implementation.md) | [Redesign sequence](../../README.md#redesign-stories)
