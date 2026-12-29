# Launch artwork

The [tab header](../../../src/components/training-root.tsx) defines the barbell path. The launcher and native splash use the same mark in orange (#ff662c) on graphite (#1e201f). The [app palette](../../../src/global/styles/dark-colors.ts) supplies both colors. The launch screen stays graphite in either system theme. The app takes over with the saved appearance.

## Exports

Center the original path at (17.5, 12) without stretching it or drawing a device mask.

- [App icon](../../../assets/icon.png) and [favicon](../../../assets/favicon.png) use an opaque square with a 46-unit viewBox at 1024 px and 48 px respectively.
- [Transparent mark](../../../assets/mark.png) uses a 67.5-unit square viewBox at 1024 px. This leaves the artwork inside the Android adaptive icon safe area. Android also uses its alpha for themed icons.
- [Expo configuration](../../../app.json) gives the same transparent mark a width of 224 on the splash screen, including the transparent padding. The visible barbell spans about 116 logical pixels.

## Native configuration

Keep the [appearance plugin](../../../src/global/appearance/with-android-appearance.ts) before `expo-splash-screen` in the plugin list. Expo runs the Android style modifications in reverse order. The splash plugin creates the theme, then the appearance plugin adds light status icons. Reversing the entries drops that setting.

## Google Play listing

Keep the approved [Google Play listing](../../../store/google-play/) in Git. Use the shared `icon.png` and `feature.png` for both languages. Edit the feature graphic in `feature.svg` with Arial Black and export it at 1024 x 500 px.

Each locale has `short.txt`, `full.txt` and five numbered screenshots in display order. Refresh screenshots with fictional workouts. Replace files in place so Git keeps the history. Leave drafts, review galleries and ZIP files outside the repository.

[.easignore](../../../.easignore) excludes the store directory and Git history from build uploads. Keep its shared rules in sync with [.gitignore](../../../.gitignore).

## Verification

- Two clean Android prebuilds produced identical resources, manifest and activity code. The launcher foreground and monochrome layer fit the 66 dp safe circle at all five densities from mdpi to xxxhdpi.
- On the API 36 Fold7 emulator, cold launches showed the centered orange mark on graphite with light status icons. The app then opened in dark mode on the cover display and light mode at 320 dp with 1.3x text. The Android cancellation and restart test passed at both widths.
- Xcode compiled the iOS launch storyboard and icon catalog. The 1024 px app icon is opaque. iOS runtime appearance remains unverified.
