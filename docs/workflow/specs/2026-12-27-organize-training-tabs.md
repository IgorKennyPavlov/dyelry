# Organize Sessions, Library and Progress

[Sessions, Library and Progress](../../../src/app/%28tabs%29/_layout.tsx) share the [phone controls](2026-12-27-redesign-phone-ui.md). Sessions is home. Progress opens statistics. The [compact header](../../../src/components/training-root.tsx) shows the current destination and profile avatar at each root. Detail screens use one stack header with [owner Back behavior](2026-12-07-make-back-navigation-predictable.md) and native gestures. The [timer route](2026-12-07-derive-tab-bar-visibility-from-route.md) hides the tabs.

[Library](../../../src/app/%28tabs%29/%28library%29/_layout.tsx) opens Templates by default. Its selector stays above the scrolling list, including with 100 templates. Templates and Exercises retain independent stacks, list positions and drafts across tab changes. Existing workout and Exercise Data paths retain their parameters, including exercise titles with encoded slashes and spaces.

A successful [To templates](../../../src/features/workouts/session-editor.tsx) selects Library and then Templates even when an exercise detail is active. [Creating a session from a template](../../../src/features/workouts/template/template-row.tsx) returns to Sessions. Both actions preserve the destination stack and switch only after a successful write.

The [profile menu](../../../src/features/profiles/profile-menu.tsx) exposes the full username, Settings, Import & export and Sign out. Settings remains available from the signed-out picker. The [root stack](../../../src/app/_layout.tsx) guards [Import & export](../../../src/features/impex/impex.tsx) by active profile. Back restores the opening context. Direct backup entry falls back to Sessions. Sign out clears private navigation. Sessions, templates and exercise data retain [backup validation, destination capture and replacement confirmation](2026-12-06-confirm-selected-backup.md).

## Verification

- General checks a disposable Android Fold7 with the SDK 58 Hermes bundle at cover width and 324 dp, font scale 1.35, English and Russian, and System, Light and Dark appearance.
- Android checks cover three tabs, Library with 100 templates, Settings return, Android Back, draft retention across tabs, both copy directions including the Exercises regression, cold and warm links for "Exercise / 7", direct timer entry and Back, sign-out and signed-out backup protection.
- Backup checks cover picker cancellation, an invalid backup, confirmed replacement for Tester with Test intact, and export to an offline local receiver.
- Bun store tests alone cover profile changes during file selection and failed writes. iOS and TalkBack audio remain unverified.
