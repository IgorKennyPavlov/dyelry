# Upgrade Expo and its native dependency set

## Implementation Notes

- Use the [Expo upgrade guide](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/) and [SDK 58 notes](https://expo.dev/changelog/sdk-58). Take native versions from the target map, including async-storage, date/time picker, picker, safe-area context, screens, and SVG.
- Use the [SDK 54 Android verification](../../../specs/2026-12-06-apply-expo-54-maintenance-patches.md#android-verification) as the upgrade baseline. Check the effective cache and document roots in the target Expo Go runtime.
- Validate the date picker and dynamic pickers, nested navigation, translation changes, document sharing, and status-bar behavior. Check whether the explicit `expo-status-bar` declaration is still needed and ensure any Expo package used through a transitive import is declared where the new SDK requires it.
- Review Expo CLI’s resulting transitive graph against the outstanding tar and other build-tool advisories. Verify async File System writes finish before reporting success.

## Validation

- Build and smoke-test the incremental SDK steps on Android. Run Fold7 checks in both postures and in-place seeded upgrades. Exercise restart, profile switching, backups, and deep links. Run iOS checks when available as best-effort verification.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
