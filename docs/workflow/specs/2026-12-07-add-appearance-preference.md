# Add Light, Dark, and System appearance settings

## Settings and persistence

The signed-out profile picker and the signed-in profile menu open the same Settings route. Appearance offers one checked choice in English and Russian. Light and Dark select a fixed app appearance. System follows device appearance changes while the app is open. The choice applies across profiles and survives a process restart. [Settings route](../../../src/app/settings/settings-screen.tsx) · [Appearance controls](../../../src/app/settings/appearance-settings.tsx) · [Settings and Back behavior](2026-12-07-add-profile-menu-and-settings.md)

[Shared settings](2026-12-30-isolate-profile-storage.md) persist `light`, `dark` or `system`. The root provider applies a saved choice before mounting themed screens. A failed save keeps the last saved choice. Missing settings use System. Unreadable settings surface a warning.

## Palettes and native surfaces

The root provider uses the resolved palette for NativeWind variables and React Navigation, and exposes the same roles to components that pass colors in props. Light keeps the established surfaces, and the palettes retain distinct workout effort, set, and timer colors. Enabled actions use React Native Button. The disabled action keeps its geometry and exposes a disabled accessibility state with a readable label. [Light palette](../../../src/shared/styles/light-colors.ts) · [Dark palette](../../../src/shared/styles/dark-colors.ts) · [Action button](../../../src/shared/components/action-button.tsx)

Expo SystemUI enables automatic appearance at launch. The [native launch screen](2026-12-29-refresh-launch-artwork.md) uses graphite in both device themes until the app loads its preference. The [Android appearance plugin](../../../plugins/with-android-appearance.ts) keeps status icons light during launch. The [appearance provider](../../../src/shared/appearance/appearance-provider.tsx) sets the Android navigation button color through Expo NavigationBar using the active app palette. On the Fold7 cover display the app's navigation icons follow its appearance. The unfolded Android launcher taskbar follows the device appearance. The keyboard is an Android-owned surface.

## Verification

The Expo NavigationBar replacement was checked on Fold7 API 36 at 411 dp in English and 320 dp in Russian at 130% text. The system buttons followed the selected appearance through app switching, restart and live system theme changes. Settings, Manage data and the profile picker reserve the navigation inset outside the scrolling content. The original build notes below describe the previous native implementation.

- `bun run check`, all 112 Bun tests, and `git diff --check` passed. A controlled storage probe verified immediate selection, one pending write across Settings visits, rollback of visible and native appearance on failure, and successful retry.
- The signed SDK 58 Android APK `DYELry-appearance-preference.apk` used the isolated package `com.ipdev.dyelry.workflowreview`. Its SHA-256 is `2058e9c8bba640e6207f4de1487fb8ae5a6a5ec1b7371523dcf455ac1a14328e`. Repeated prebuilds produced identical launch styles and activity code, with one generated navigation block and one entry for each launch style. Introspection confirmed automatic appearance for Android and iOS. iOS coverage was configuration only.
- A disposable API 36 Fold7 verified both Settings entry points, missing and invalid saved values, all three choices across cold restarts and profile switches, live System changes in both directions, and both explicit choices against the opposite device setting. Recordings showed navy before the themed app on cold start and dark surfaces through the recorded Settings transitions in Dark.
- The profile draft survived Settings, Back, and a warm workout link. A Template set draft survived a device theme change, and a Session exercise draft survived a Settings appearance change. Header Back and Android Back preserved Cancel and Discard. Native checks covered headers, tabs, autocomplete, date and muscle pickers, dialogs, checked and disabled controls, and keyboard dismissal and tab restoration.
- The Fold7 cover check verified status and navigation icons with opposite app and device appearances. Start and Stop stayed above the navigation inset. Confirming Stop and leaving with Back restored the tabs. The dark set list displayed all five effort colors.
- Seven sampled action bounds matched the signed Light baseline. The green Start background stayed `#008000`. The following contrast ratios compare the baseline and the final Light palette.

  | Label                     | Baseline |  Final |
  | ------------------------- | -------: | -----: |
  | Primary                   |   3.12:1 | 6.70:1 |
  | Destructive               |   4.00:1 | 6.53:1 |
  | Orange secondary and Stop |   1.97:1 | 6.04:1 |
  | Green Start               |   5.14:1 | 5.14:1 |
  | Disabled                  |   1.94:1 | 4.55:1 |
