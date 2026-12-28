# Upgrade Expo and its native dependency set

DYELry uses Expo `58.0.26`, React Native `0.88.1`, and React and React types `19.3.0`. The Android release uses the New Architecture, compiles against API 37, and targets API 36. Generated iOS projects target 16.4. The SDK upgrade preserved the document-backed workout stores, existing backup formats, and the light appearance configured at the time. [Manifest](../../../package.json) [Lockfile](../../../bun.lock) [Expo SDK 58](https://expo.dev/changelog/sdk-58)

## Staged native dependencies

The upgrade started from the verified SDK 54 baseline and built each later SDK in sequence. The table records the exact direct pins used at each stage. All new direct pins met DYELry’s 14-day release minimum on December 7, 2026. Dashes indicate packages without a direct pin at that stage. [SDK 54 maintenance](2026-12-06-apply-expo-54-maintenance-patches.md) [Release-age policy](../../../bunfig.toml)

| Package | SDK 54 | SDK 55 | SDK 56 | SDK 57 | SDK 58 |
| --- | --- | --- | --- | --- | --- |
| `expo` | 54.0.38 | 55.0.32 | 56.0.24 | 57.0.33 | 58.0.26 |
| `react` | 19.1.0 | 19.2.0 | 19.2.3 | 19.2.3 | 19.3.0 |
| `@types/react` | 19.1.17 | 19.2.18 | 19.2.18 | 19.2.18 | 19.3.0 |
| `react-native` | 0.81.5 | 0.83.10 | 0.85.3 | 0.86.3 | 0.88.1 |
| `expo-checkbox` | 5.0.8 | 55.0.4 | 56.0.1 | 57.0.0 | 58.0.2 |
| `expo-constants` | 18.0.14 | 55.0.17 | 56.0.27 | 57.0.24 | 58.0.16 |
| `expo-dev-client` | 6.0.21 | 55.0.41 | 56.0.28 | 57.0.21 | 58.0.21 |
| `expo-document-picker` | 14.0.8 | 55.0.17 | 56.0.4 | 57.0.3 | 58.0.5 |
| `expo-file-system` | 19.0.24 | 55.0.26 | 56.0.11 | 57.0.7 | 58.0.14 |
| `expo-font` | — | 55.0.8 | 56.0.7 | 57.0.4 | 58.0.12 |
| `expo-linking` | 8.0.12 | 55.0.17 | 56.0.19 | 57.0.14 | 58.0.17 |
| `expo-localization` | 17.0.9 | 55.0.19 | 56.0.6 | 57.0.2 | 58.0.5 |
| `expo-modules-core` | — | — | 56.0.27 | 57.0.26 | 58.1.0 |
| `expo-router` | 6.0.24 | 55.0.18 | 56.2.22 | 57.0.31 | 58.0.32 |
| `expo-sharing` | 14.0.8 | 55.0.25 | 56.0.27 | 57.0.26 | 58.0.23 |
| `expo-status-bar` | 3.0.9 | — | — | — | — |
| `expo-system-ui` | — | 55.0.22 | 56.0.5 | 57.0.4 | 58.0.7 |
| `@expo/vector-icons` | — | 15.1.1 | 15.1.1 | 15.1.1 | 15.1.1 |
| `@react-native-async-storage/async-storage` | 2.2.0 | 2.2.0 | 2.2.0 | 2.2.0 | 2.2.0 |
| `@react-native-community/datetimepicker` | 8.4.4 | 8.6.0 | 9.1.0 | 9.1.0 | 9.2.1 |
| `@react-native-picker/picker` | 2.11.1 | 2.11.4 | 2.11.4 | 2.11.4 | 2.11.4 |
| `@react-navigation/elements` | 2.9.5 | 2.9.46 | — | — | — |
| `react-native-gesture-handler` | — | — | 2.31.2 | 2.32.0 | 3.3.0 |
| `react-native-reanimated` | — | 4.2.1 | 4.3.1 | 4.5.1 | 4.7.1 |
| `react-native-safe-area-context` | 5.6.2 | 5.6.2 | 5.7.0 | 5.7.0 | 5.11.1 |
| `react-native-screens` | 4.16.0 | 4.23.0 | 4.26.2 | 4.26.2 | 4.30.1 |
| `react-native-svg` | 15.12.1 | 15.15.3 | 15.15.4 | 15.15.4 | 15.16.0 |
| `react-native-worklets` | — | 0.7.4 | 0.8.3 | 0.10.1 | 0.13.0 |

Expo Router’s drawer dependency autolinks Gesture Handler. Pinning it from SDK 56 onward keeps the actual Android module within Expo’s range. The first SDK 56 resolution pulled Gesture Handler 3.5.0 through the drawer’s peer range. The corrected 2.31.2 pin passed autolinking and was used for the installed release. The icon and UUID imports declare their own packages, and Vector Icons has a compatible Expo Font pin. SDK 58 still resolves Expo Status Bar transitively through Expo Router. [Manifest](../../../package.json) [Lockfile](../../../bun.lock)

### Dependency verification

| SDK | Online Expo package check | Installed Android autolinks | Audit findings |
| --- | --- | --- | --- |
| 54 | The declared native package check passed. The full check reported the TypeScript alias against `~5.9.2`. | The historical baseline resolved Reanimated 4.2.1 and Worklets 0.7.3 outside the bundled ranges. | 37 |
| 55 | The declared native package check passed. The full check reported the same TypeScript difference. | All 23 mapped modules matched. | 32 |
| 56 | The full check passed with the scoped TypeScript alias exception. | All 26 mapped modules matched. | 32 |
| 57 | The online service recommended five patches that were still inside the 14-day window. The installed-map check passed. | All 26 mapped modules matched. | 31 |
| 58 | The online service recommended six patches that were still inside the 14-day window. The installed-map check passed. | All 26 mapped modules matched. | 29 |

The SDK 56 through 58 check exception is scoped to TypeScript `~6.0.3`. The installed alias reports package version 6.0.2 and exposes the requested 6.0.3 JavaScript API. For SDKs 57 and 58, the local check used the installed Expo map. The map bytes matched the published package, and the actual React Native and Expo Android autolink results were checked against it. [TypeScript toolchain](2026-12-06-upgrade-typescript-toolchain.md) [SDK 55 map](https://cdn.jsdelivr.net/npm/expo@55.0.32/bundledNativeModules.json) [SDK 56 map](https://cdn.jsdelivr.net/npm/expo@56.0.24/bundledNativeModules.json) [SDK 57 map](https://cdn.jsdelivr.net/npm/expo@57.0.33/bundledNativeModules.json) [SDK 58 map](https://cdn.jsdelivr.net/npm/expo@58.0.26/bundledNativeModules.json)

On SDK 57 the online service recommended Expo 57.0.34, Constants 57.0.25, Dev Client 57.0.22, Router 57.0.32, and Sharing 57.0.27. On SDK 58 it recommended Expo 58.1.1, Dev Client 58.0.22, File System 58.0.16, Modules Core 58.2.1, Router 58.0.34, and Sharing 58.0.24. The earliest matching release for each recommendation was under 14 days old at verification. [Expo upgrade guide](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/)

## Navigation, appearance, and storage

The Android nested header uses Expo Router’s `Header` and `getHeaderTitle` in the Router navigation context. The Android tabs header accounts for the status bar inset, so the nested header adds zero status bar height. Native iOS headers stay opaque so forms start below them with SDK 58. React Native’s public entry point supplies the input-mode and gesture types. [Nested header](../../../src/components/nested-stack-header.tsx) [SDK 56 Router migration](https://docs.expo.dev/router/migrate/sdk-55-to-56/) [SDK 58 Router migration](https://docs.expo.dev/router/migrate/sdk-57-to-58/)

Independent SDK 54 and 58 route generation matched all 21 `hrefInputParams` and all 21 `hrefOutputParams` object members, including their paths and parameters. The SDK 58 `href` string union changed representation and member count. With generated SDK 58 types, the compiler accepted the existing app and valid route probes and rejected invalid paths and parameters.

At the SDK 58 upgrade, Expo SystemUI applied the configured light appearance on Android, and the status bar stayed readable against the blue tabs header. The appearance preference spec defines the current automatic launch configuration, app overrides, and Android system bar behavior. [Expo SystemUI](https://docs.expo.dev/versions/v58.0.0/sdk/system-ui/) [Appearance preference](2026-12-07-add-appearance-preference.md)

The storage adapter uses `copySync` and `moveSync` beginning with SDK 56 and `writeSync` with SDK 58. It verifies staged bytes before publishing. A replacement stages the document, preserves the current file as `.previous`, and publishes the staged file. If publication fails after preserving the previous file, the adapter restores it immediately when possible or recovers it on the next load. Separate file handles keep the fixed paths intact when `moveSync` updates its receiver URI. The persistent storage contract defines document paths and profile-deletion ordering. The workout file contract defines compatibility and migration. [Storage adapter](../../../src/store/persistent-store/store-files.ts) [Document storage contract](2026-12-06-move-workout-data-to-documents.md) [Workout format](2026-12-07-track-tension-time.md#workout-file-version-2)

## Native verification

- Each stage passed a frozen Bun installation, `bun run check`, and all 89 Bun tests. The local arm64-v8a Android release APKs bundled production Hermes code. They used one throwaway application ID, one debug signing certificate, and successive version codes 54 through 58. The emulator used fresh userdata and only copied Fold7 hardware and skin settings. The devices and fixtures were synthetic and all builds ran locally.
- The harness used Bun 1.4.2, Node.js 26.14.0, Android Studio JDK 17.0.9, and NDK 27.1.12297006. The Gradle wrappers were 8.14.3 for SDK 54, 9.0.0 for 55, 9.3.1 for 56 and 57, and 9.4.1 for 58. SDKs 54 through 57 compiled against Android API 36. SDK 58 compiled against API 37 with Build Tools 37.0.0 and still targeted API 36. The SDK 54 and 55 release builds needed a generated-only link from the Worklets library under `intermediates/cxx/RelWithDebInfo/` to the Reanimated linker's expected `intermediates/cmake/release/obj/arm64-v8a/` path. SDKs 56 through 58 built with their generated paths as supplied.
- All four Android upgrades preserved the same signing certificate, original install time, and SHA-256 hashes for all ten seeded documents. The SDK 56 and 58 apps recovered a document-side previous file and relocated a cache-side previous file with exact bytes. On SDK 58, denying directory write permission surfaced a save error and preserved the original file hash. Restoring write permission let the retry publish the draft. The persistence suite also covered rollback after a failed publication. [Persistence tests](../../../tests/integration/workout-migration.test.ts)
- The Fold7 covered the 1080 × 2520 cover display and the 1968 × 2184 inner display. Date selection changed on both. Side and feeling pickers, all five tabs, the nested header, the header Back action, and Android Back worked. Leaving the timer restored the tabs. The bottom of Start met the top of Android’s system navigation area at y = 2394 on the cover and y = 2037 on the inner display, measured from the top of each display. The boundary held in Android light and night modes. Start and Stop saved both timestamps. [Session timer](../../../src/features/workouts/session/timer.tsx)
- The legacy profile opened version 0 workouts and saved their existing version 1 representation while preserving the other profile’s hashes. Russian and the selected profile survived a cold restart. Android Documents imported separate version 0 and version 1 backups. Both exports delivered the exact document bytes to a local share receiver. Other document hashes matched before and after imports, and a cold deep link opened the final imported workout. [Backup integration](../../../src/store/persistent-store/file-system.ts)
- The Expo Go 58.0.6 probe reported `file:///data/user/0/host.exp.exponent/cache/ExperienceData/<experience>/` and `file:///data/user/0/host.exp.exponent/files/ExperienceData/<experience>/`. It wrote a synthetic file, copied it from cache into documents, moved it into place, and reopened the same bytes in a new Expo Go process. [Expo Go SDK 58](https://expo.dev/go?device=false&platform=android&sdkVersion=58)
- The generated Podfile and Xcode project targeted 16.4 on SDKs 56, 57, and 58. Xcode reported zero installed iOS simulator runtimes.

## Remaining audit findings

The December 7, 2026 audit fell from 37 distinct advisory IDs on SDK 54 to 29 on SDK 58. Eight cleared and zero were added. The final set contains one critical, 18 high, seven moderate, and three low findings. The 17 remaining `tar` findings are on the existing EAS CLI path, which resolves `tar@7.5.21`. [EAS CLI dependency contract](2026-12-06-pin-eas-cli.md)

| Package | Remaining advisory IDs |
| --- | --- |
| `cross-spawn` | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh), [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) |
| `diff` | [GHSA-73rr-hh4g-fpgx](https://github.com/advisories/GHSA-73rr-hh4g-fpgx) |
| `glob` | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) |
| `minimatch` | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4), [GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w) |
| `node-forge` | [GHSA-w73w-hhm4-q25p](https://github.com/advisories/GHSA-w73w-hhm4-q25p) |
| `tar` | [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh), [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x), [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27), [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p), [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m), [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4), [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73), [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg), [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5), [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6), [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339), [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv), [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp), [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp), [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9), [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x), [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f) |
| `ts-deepmerge` | [GHSA-87mf-gv2c-c62c](https://github.com/advisories/GHSA-87mf-gv2c-c62c) |
| `uuid` | [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) |
