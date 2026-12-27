# Organize Sessions, Library and Progress

## Implementation

1. Map the five routes in [Tabs](../../../../../src/app/%28tabs%29/_layout.tsx) and [root layout](../../../../../src/app/_layout.tsx) to three visible destinations. Keep route identity, direct entry and existing path compatibility when reorganizing stacks. Use the [owner rules](../../../specs/2026-12-07-flatten-session-and-template-stacks.md) and [Back contract](../../../specs/2026-12-07-make-back-navigation-predictable.md).
2. Wire Library to the current list owners first. Retarget direct tab jumps in [session actions](../../../../../src/features/workouts/session-editor.tsx) and [template copies](../../../../../src/features/workouts/session-list-item.tsx). A successful To templates selects Library / Templates. Creating a session returns to Sessions. Keep existing success and failure handling.
3. Extend [ProfileMenu](../../../../../src/features/profiles/profile-menu.tsx) and present [ImpEx](../../../../../src/features/impex/impex.tsx) as a guarded destination with a return path. Restyle its three collection controls without changing validation, [confirmation or destination capture](../../../specs/2026-12-06-confirm-selected-backup.md). Keep the full account name accessible from a compact avatar.
4. Check the active route for [timer visibility](../../../specs/2026-12-07-derive-tab-bar-visibility-from-route.md). Coordinate top and bottom insets once per visible surface. Avoid a second oversized header on nested routes.

## Verification

- Exercise cold and warm entry, signed-in and signed-out links, Android Back from each root, tab changes during edits, both copy actions and a set timer opened directly. Verify IDs containing slashes still resolve correctly.
- With throwaway profiles, exercise Settings, import cancellation, invalid files, export and confirmed replacement. Switch accounts during a picker and verify destination isolation. Verify Sign out never exposes another profile's draft.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
