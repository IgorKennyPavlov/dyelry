# Flatten the Session and Template stacks

## Implementation

- Use the verified Back and Save behavior as the baseline. Capture the route matches and options before removing the `[sessionID]` and `exercise/[exerciseID]` stack layouts under `session/` and `template/`. Keep the existing leaf route files and test their links with dynamic IDs. [Back navigation](../../../specs/2026-12-07-make-back-navigation-predictable.md) · [Workout write outcomes](../../../specs/2026-12-07-navigate-after-successful-workout-writes.md) · [Route tree](../../../../../src/app)
- Configure each leaf’s static or dynamic header options on its remaining workout stack. Keep the shared nested header where needed, the timer’s tab visibility, and its bottom safe area. [Shared header](../../../../../src/components/nested-stack-header.tsx) · [Timer tab visibility and insets](../../../specs/2026-12-07-derive-tab-bar-visibility-from-route.md)

## Verification

- Run `bun run check` and `bun test`. Compare generated typed routes and representative deep links to the baseline. Verify the two removed navigator levels per workout tab are gone.
- On Android, navigate list → workout → exercise → set in both tabs and unwind through the same screens. Check that Back from another tab’s root restores the active Sessions screen. Cover a directly opened editor, Save and Delete, dirty Back, switching workout tabs, both copy directions, and timer Stop. Compare the headers and verify Start and Stop stay above the Android system controls. [Android verification harness](../../../specs/2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness)
