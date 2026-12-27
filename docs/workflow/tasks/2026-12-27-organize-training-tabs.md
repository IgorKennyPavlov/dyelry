# Organize Sessions, Library and Progress

I want to find workouts, reference data and results immediately. I reach infrequent settings and backups through my profile without giving up a training tab.

## Direction

- Use three labeled tabs. Sessions stays home. Library has a persistent Templates / Exercises selector and opens one list at a time. Progress takes over the statistics destination.
- Keep the avatar as the way to reach Settings, Import & export and Sign out. Preserve the signed-out Settings entry and keep all backup operations scoped to the signed-in profile.
- Use one compact header for the current context. Back goes to the owner. Retain drafts and the current workout when changing tabs. Keep the timer free of tabs.

## Acceptance direction

- Both Library choices are visible before scrolling, even with 100 templates. Template creation, copying in both directions and Exercise Data remain reachable. Existing workout links land on the right record.
- Settings and backup Back actions restore the opening context. Sign-out clears private navigation. No tab, shortcut or stale link bypasses profile checks or backup confirmation.

Builds on [Shared phone controls](../specs/2026-12-27-redesign-phone-ui.md).


## Implementation

1. Map the five routes in [Tabs](../../../src/app/%28tabs%29/_layout.tsx) and [root layout](../../../src/app/_layout.tsx) to three visible destinations. Keep route identity, direct entry and existing path compatibility when reorganizing stacks. Use the [owner rules](../specs/2026-12-07-flatten-session-and-template-stacks.md) and [Back contract](../specs/2026-12-07-make-back-navigation-predictable.md).
2. Wire Library to the current list owners first. Retarget direct tab jumps in [session actions](../../../src/features/workouts/session-editor.tsx) and [template copies](../../../src/features/workouts/session-list-item.tsx). A successful To templates selects Library / Templates. Creating a session returns to Sessions. Keep existing success and failure handling.
3. Extend [ProfileMenu](../../../src/features/profiles/profile-menu.tsx) and present [ImpEx](../../../src/features/impex/impex.tsx) as a guarded destination with a return path. Restyle its three collection controls without changing validation, [confirmation or destination capture](../specs/2026-12-06-confirm-selected-backup.md). Keep the full account name accessible from a compact avatar.
4. Check the active route for [timer visibility](../specs/2026-12-07-derive-tab-bar-visibility-from-route.md). Coordinate top and bottom insets once per visible surface. Avoid a second oversized header on nested routes.

## Verification

- Exercise cold and warm entry, signed-in and signed-out links, Android Back from each root, tab changes during edits, both copy actions and a set timer opened directly. Verify IDs containing slashes still resolve correctly.
- With throwaway profiles, exercise Settings, import cancellation, invalid files, export and confirmed replacement. Switch accounts during a picker and verify destination isolation. Verify Sign out never exposes another profile's draft.

Apply the [shared checks](../README.md#redesign-checks) to this story.
