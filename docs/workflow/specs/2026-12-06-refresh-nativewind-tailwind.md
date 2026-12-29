# Refresh NativeWind 4 and Tailwind 3

DYELry pins NativeWind `4.2.7` and Tailwind CSS `3.4.19`. These were the newest stable releases on their respective major versions that met DYELry's release-age policy on December 7, 2026. The Expo SDK 54 integration loads the global CSS through `withNativeWind`, the NativeWind Babel preset, and the Tailwind 3 configuration. [Manifest](../../../package.json) [Lockfile](../../../bun.lock) [Release-age policy](../../../bunfig.toml) [Metro](../../../metro.config.ts) [Babel](../../../babel.config.ts) [Tailwind](../../../tailwind.config.ts) [NativeWind 4 installation](https://www.nativewind.dev/docs/getting-started/installation)

## Dependency resolution

| Dependency | Before refresh | After refresh |
| --- | --- | --- |
| NativeWind | `4.2.1` | `4.2.7` |
| Tailwind CSS | `3.4.4` | `3.4.19` |
| NativeWind's `react-native-css-interop` | `0.2.1` | `0.2.7` |
| CSS interop's Lightning CSS | `1.27.0` | `1.27.0` |
| CSS interop's `semver` | `7.7.4` | `7.8.6` |
| Tailwind's PostCSS | `8.5.23` | `8.5.23` |
| Tailwind's `postcss-load-config` | `4.0.2` | `4.0.2` |
| Tailwind's `lilconfig` | `2.1.0` | `3.1.3` |
| Expo Metro's PostCSS | `8.4.49` | `8.4.49` |

Bun shares `lilconfig` `3.1.3` with its existing consumers. The resolved native packages include Reanimated `4.2.1`, Worklets `0.7.3`, Safe Area Context `5.6.2`, and SVG `15.12.1`. The baseline and updated audits reported the same 36 advisory IDs, including the existing PostCSS advisories.

## Build verification

- The frozen Bun install, `bun run check`, and the 89-test Bun suite passed.
- Production Android Metro export and embedded Hermes bundle generation passed on both revisions with Node `26.14.0`. The Tailwind update moved NativeWind directives within the generated Android CSS. Metro's compiled Android styles were byte-identical. An independent compilation matched all 75 Android class declarations, their relative precedence, and stylesheet metadata.

## Fold7 verification

Both Hermes bundles ran in the same disposable standalone SDK 54 native harness with developer support disabled. The test APKs used the same native code, manifest, and Android resources. The harness packaged each production `expo export:embed` bundle into the native shell and signed each APK with the debug key. A synthetic profile and workout supplied the test data. [SDK 54 standalone harness](2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness)

The disposable AVD copied the Fold7 hardware settings and booted with fresh userdata. Android reported a `1080 × 2520` viewport for the closed cover display and `1968 × 2184` for the opened inner display. The test selected the physical display ID for each screenshot. After the emulator compositor returned a black frame on unfolding, restarting the disposable AVD in the opened posture restored inner-display capture. [Android emulator posture controls](https://android-developers.googleblog.com/2026/08/emulator-adaptive.html)

- Across both postures and Android light and night modes, all 32 baseline/candidate screenshot pairs had identical app and bottom navigation pixels and matching UI hierarchies. Full-frame differences were confined to the system status bar. The native date picker and system navigation respond to Android night mode, and DYELry's screens keep their configured light appearance. [Expo app appearance](../../../app.json)
- The date picker opened, the session form accepted typed input, the Sessions and Templates tabs switched, and nested session and exercise navigation worked in both builds. Back from the timer restored the tab bar. The timer's Start button ended at the system navigation inset on both builds and themes, at `y = 2394` on the cover display and `y = 2037` on the inner display. [Session date controls](../../../src/app/sessions/session-list/session-list.tsx) [Session timer](../../../src/app/sessions/set-timer/set-timer-screen.tsx)
