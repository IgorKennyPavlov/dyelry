# Flatten the Session and Template stacks

## Route structure

Sessions and Templates each have one stack, anchored at their respective lists. They share one screen registration for workout details, exercises and editors. Sessions also owns the timer. Each stack uses the shared Android header and retains its active screen and draft across tab changes. [Session stack](../../../src/app/sessions/sessions-stack.tsx) · [Template stack](../../../src/app/library/templates/templates-stack.tsx) · [Shared screen header](../../../src/app/components/nested-stack-header.tsx) · [Tabs layout](../../../src/app/training-tabs.tsx)

## Back and owner identity

Header and Android Back use the stack history. Tapping a load warning in Sessions can skip levels. The [set shortcut](../../../src/app/workouts/set-history-routes.ts) fills in the owning workout and exercise before opening the Set editor. Matching parents keep their route keys. Separate `sessionID` and `exerciseID` parameters preserve imported IDs containing slashes. [Shared workout screens](../../../src/app/workouts/workout-screens.ts) · [Draft and tab history](2026-12-07-make-back-navigation-predictable.md)

Confirmed Save and Delete, valid unchanged saves, cross-tab copies, and discard prompts retain their established destinations. The Session timer hides the tabs while active. Back preserves a running set’s start time, and confirmed Stop opens its Set editor with the tabs visible. [Workout write outcomes](2026-12-07-navigate-after-successful-workout-writes.md) · [Timer visibility and insets](2026-12-07-derive-tab-bar-visibility-from-route.md)

## Verification

- The installed Expo Router generator produced byte-for-byte identical declarations before and after flattening. All 18 public paths resolved to the same leaf files and parameters. Independent review checked 22 link cases, including encoded slash IDs, and confirmed that the four layouts beneath the dynamic workout and exercise directories were removed. A focused StackRouter probe verified exact owner reuse and replacement when the owner was absent. The frozen Bun install, `bun run check`, all 100 Bun tests, and `git diff --check` passed.
- The signed standalone Expo SDK 58 baseline and candidate ran with synthetic data on the same API 36 Android Fold7 inner display with three-button navigation. Both builds passed the in-app list → workout → exercise → set flow in both tabs. The candidate passed all 16 cold and warm direct-link cases for Exercise and Set editors using header Back and Android `KEYCODE_BACK`, including warm links over a different workout or exercise. Candidate checks also covered creation, Save, Delete, failed Save and retry, Cancel and Discard, draft restoration, both cross-tab copy directions, a same-tab Template copy, and the Android backup picker.
- Baseline and candidate editor title and Back button bounds matched. The timer retained its blue tab header and white screen header, and Start and Stop ended at y = 2037, where Android navigation began. In-app and cold and warm timer entry hid the tabs. Header and hardware Back returned to the correct exercise, and resuming and confirming Stop preserved the same set and start time.
