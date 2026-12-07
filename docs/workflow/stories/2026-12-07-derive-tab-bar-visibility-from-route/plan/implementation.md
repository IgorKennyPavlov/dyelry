# Derive tab-bar visibility from the active route

## Implementation

- Read `useSegments()` in the [tabs layout](../../../../../src/app/%28tabs%29/_layout.tsx). Match the full `(tabs)/session/[sessionID]/exercise/[exerciseID]/set/timer` route and set `tabBarStyle` to hide the bar there. Keep `tabBarHideOnKeyboard` and the current tab options.
- Remove the visibility hook from the timer component and delete the now-unused hook and store. Keep the timer’s bottom safe-area wrapper and its existing route transitions. [Timer component](../../../../../src/features/workouts/session/timer.tsx) · [Back navigation](../../../specs/2026-12-07-make-back-navigation-predictable.md)

## Verification

- Run `bun run check` and verify there are no remaining references to the visibility hook or store. Check the route predicate on the timer with and without `setID`, both set editors, and an Exercise Data item titled `timer`.
- On Android with disposable data, open the timer for a new and an existing set. Verify its headers, hidden tabs, and accessible Start and Stop controls. Check that Back restores the previous screen’s tabs and confirming Stop restores the tabs in the set editor. Verify the keyboard still hides the bar on a form where the bar is normally visible.
