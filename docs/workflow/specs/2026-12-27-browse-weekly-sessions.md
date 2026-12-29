# Browse and edit weekly sessions

[Sessions](../../../src/app/sessions/session-list/session-list.tsx) opens on the current local Monday through Sunday. The scrolling header shows one week range between arrows. Tap the range to choose a date. A [horizontal swipe](../../../src/app/sessions/session-list/week-swipe.ts) across rows or blank space moves one week and brings the header back into view. Add session stays below the list.

[Week selection and search](../../../src/app/sessions/session-list/weekly-sessions.ts) include both week endpoints and keep undated sessions visible in every week. The [session interval](../../../src/shared/helpers.ts) uses the first available set start, including a copied workout started on exercise three. Search matches session or exercise titles across the selected week, ignoring case and surrounding spaces. Empty weeks and searches without matches have distinct messages. Clearing search retains the week. Returning from details preserves the list's query and position.

Each [row](../../../src/app/sessions/session-list/session-row.tsx) opens exercises and shows the title, date and approximate minutes when both endpoints are known. Missing names and dates have localized fallbacks. The separate pencil opens the [editor](../../../src/app/workouts/workout-editor/workout-editor-screen.tsx). Title and comment are optional. Creating a blank session opens its details by replacing the editor. Updating returns to the list. Failed writes retain the draft, Back protects unsaved edits and deletion requires confirmation.

Copy is disabled until a record exists. Copying uses saved values. Sessions copy to Library Templates and templates duplicate within Templates. The shared editor identifies Template actions and the deletion prompt in both languages.

## Verification

General checks the disposable Fold7 SDK 58 Hermes build on the cover and at 320 dp with 1.35 text scaling, in English and Russian and both themes. Checks cover week boundaries, arrows, native date selection, typing and clearing search, no matches, a third-exercise start, blank creation, undated rows and separate pencil and row taps. A denied save preserves the file and retry succeeds. Canceling deletion preserves the draft.

General also verifies return position, vertical scrolling, swipes over a row and blank space, a week swipe deep in the list, Template actions and the Progress picker. iOS and TalkBack audio remain unverified.

[Week tests](../../../tests/unit/app/sessions/session-list/weekly-sessions.test.ts) cover local boundaries and bilingual filtering. [Swipe tests](../../../tests/unit/app/sessions/session-list/week-swipe.test.ts) cover direction, distance and diagonal movement.

[Redesign sequence](../README.md#redesign-stories) | [Training tabs](2026-12-27-organize-training-tabs.md)
