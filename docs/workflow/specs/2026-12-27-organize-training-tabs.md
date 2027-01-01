# Organize Sessions, Library and Progress

[Sessions, Library and Progress](../../../src/app/training-tabs.tsx) share the [phone controls](2026-12-27-redesign-phone-ui.md). Sessions is home. Progress opens statistics. The [compact header](../../../src/app/components/training-root.tsx) shows the current destination and profile avatar at each root. Detail screens use one stack header with [owner Back behavior](2026-12-07-make-back-navigation-predictable.md) and native gestures. The [timer route](2026-12-07-derive-tab-bar-visibility-from-route.md) hides the tabs.

[Library](../../../src/app/library/library-tabs.ts) opens Templates by default. Its selector stays above the scrolling list, including with 100 templates. Templates and Movements retain separate stacks. Programs opens a third list. The [step preview](../../../src/app/library/programs/program-preview-screen.tsx) works from Library and Add session. The selector preserves a full-height target for each section and fits each translated label on one line. Workout IDs and exercise titles pass directly as parameters, including slashes and spaces.

A successful [To templates](../../../src/app/workouts/workout-editor/workout-editor-screen.tsx) selects Library and then Templates even when an exercise detail is active. [Creating a session from a template](../../../src/app/library/templates/template-row.tsx) returns to Sessions. Both actions preserve the destination stack and switch only after a successful write.

The [profile menu](../../../src/app/profiles/profile-menu.tsx) shows the full name, Settings, Export, Import and Sign out. Settings is also available while signed out. The [root stack](../../../src/app/root-stack.tsx) guards [backup and cleanup](2026-12-28-back-up-profile-preferences.md) by active profile. Back restores the opening context. Sign out clears private navigation.

## Verification

- General checks a disposable Android Fold7 with the SDK 58 Hermes bundle at cover width and 324 dp, font scale 1.35, English and Russian, and System, Light and Dark appearance.
- Android checks cover three tabs, Library with 100 templates, Settings return, Android Back, draft retention across tabs, both copy directions including the Exercises regression, cold and warm links for "Exercise / 7", direct timer entry and Back, sign-out and signed-out backup protection.
- Backup checks cover picker cancellation, an invalid backup, confirmed replacement for Tester with Test intact, and export to an offline local receiver.
- Bun store tests alone cover profile changes during file selection and failed writes. iOS and TalkBack audio remain unverified.
