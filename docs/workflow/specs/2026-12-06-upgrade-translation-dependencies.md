# Upgrade the translation libraries together

DYELry pins i18next `27.2.4` and react-i18next `18.0.3`. These were the newest stable releases that met the 14-day npm release age when work began on December 7, 2026. The adapter accepts i18next `>=27.0.1` and React `>=18.0.0`. Both packages require Node `>=22` and accept the installed TypeScript 5.9. The lockfile also moves `html-parse-stringify` to `4.0.1` and drops its former `void-elements` dependency. [Manifest](../../../package.json) [Lockfile](../../../bun.lock) [Release-age policy](../../../bunfig.toml) [i18next registry metadata](https://registry.npmjs.org/i18next) [react-i18next registry metadata](https://registry.npmjs.org/react-i18next)

## Locale startup and selection

The root layout waits for i18next to initialize before mounting translated screens. Startup reads the existing AsyncStorage `language` key. With no saved value, it uses and saves the first device locale if DYELry bundles it, or English otherwise. If reading the preference fails, startup uses English. If saving the initial default fails, that locale still applies for the current run. Settings saves an explicit language choice to the same key before applying it. The English bundle supplies missing translations, and interpolation uses the bundled strings with escaping enabled. [Root layout](../../../src/app/_layout.tsx) [Translation initialization](../../../src/global/i18n/i18n.ts) [Language Settings](../../../src/features/settings/language-settings.tsx) [English bundle](../../../src/global/i18n/en-US.json) [Russian bundle](../../../src/global/i18n/ru-RU.json)

## Build tooling

Local Expo and EAS CLI tooling use Node `26.14.0` LTS. The `development`, `development-simulator`, `preview`, and `production` EAS profiles set the same Node version for Android and iOS. Bun `1.4.2` installs from the shared lockfile, and the scoped EAS CLI overrides still apply. An official Node arm64 macOS binary verified by SHA-256 ran Expo CLI `54.0.28`, the SDK compatibility check, Android prebuild, Metro export, and EAS CLI `27.11.0`. The local EAS resolver confirmed both version pins for all eight platform and profile combinations. Hosted verification covered configuration and documented builder OS support. [Local build commands](../../../README.md#build) [EAS configuration](../../../eas.json) [EAS CLI pins](2026-12-06-pin-eas-cli.md) [EAS Node setting](https://docs.expo.dev/eas/json/#common-properties-for-native-platforms) [Expo builder images](https://docs.expo.dev/build-reference/infrastructure/) [Node 26 platform support](https://github.com/nodejs/node/blob/v26.14.0/BUILDING.md#platform-list) [Node release](https://nodejs.org/en/blog/release/v26.14.0)

## Dependency audit

On December 7, 2026, `bun audit --json` went from 37 distinct advisories on base `e88661f` to 36 with the upgraded lockfile. The moderate i18next advisory was the sole removal. The updated audit reported 1 critical, 23 high, 10 moderate, and 2 low findings. A clean frozen install, `bun run check`, and all 89 Bun tests passed. [i18next advisory](https://github.com/advisories/GHSA-6jcc-5g8w-32mx)

## Startup diagnosis

Ordinary cold starts succeeded with the original translation pins in both fresh and saved-preference control runs. Ordinary cold starts also succeeded with the upgraded pins before the startup fix. To expose the race, the disposable harness held an exclusive SQLite transaction on the AsyncStorage database for 2.8 seconds during a cold launch. The app logged `NO_I18NEXT_INSTANCE` and kept showing translation keys after the read completed. A separate diagnostic APK added a temporary Hermes promise-rejection logger. Metro symbolicated `TypeError: undefined is not a function` to the original `setupLang` call in `lang-selector.tsx:40`. The selector had rendered before the adapter had an initialized instance, so its effect called `changeLanguage` on the placeholder. The root now waits for initialization, and the selector handles explicit choices. [Translation initialization](../../../src/global/i18n/i18n.ts) [Earlier storage verification](2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness)

## Standalone Android verification

The local API 36 arm64 emulator used a disposable application ID, synthetic profile and workout files, JDK 17, and Gradle 8.14.3. In the disposable prebuild project, the debug APK embedded the Hermes bundle using `debuggableVariants = []`. Developer support was disabled in the generated Android application, and Dev Client was omitted from the harness. Worklets was built before the app, and the expected CMake library path was linked to the compiled arm64 library inside generated intermediates. The final APK used the standard Expo Router entry and the real application source and locale bundles. [Android build and startup harness](2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness)

- Seven final cold launches covered saved English and Russian preferences, supported and unsupported device locales, the same forced SQLite delay, and a failed AsyncStorage read caused by a synthetic value exceeding the SQLite cursor capacity. The delayed read restored Russian and the failed read opened the selected profile in English.
- The profile picker and signed-in header switched between Russian and English. An exercise opened by a Russian cold deep link showed `ВЕС` and the English `REST` fallback for the missing `list.set.rest` key.
- Both confirmation dialogs interpolated the synthetic profile name, displaying `Удаление пользователя Locale Fixture` and `Deleting user Locale Fixture`.

All Android builds and runs were local. An iOS simulator runtime was unavailable.
