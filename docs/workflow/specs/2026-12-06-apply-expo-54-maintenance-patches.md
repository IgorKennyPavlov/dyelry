# Apply Expo SDK 54 maintenance patches

DYELry uses Expo `54.0.38` and its aligned native module patches. The application continues to load saved workouts and profiles from the existing document stores. [Manifest](../../../package.json) [Lockfile](../../../bun.lock) [Persistent storage contract](2026-12-06-move-workout-data-to-documents.md)

## Exact pins

Expo `54.0.38` was the latest stable SDK 54 release on December 6, 2026. The published `bundledNativeModules.json` and Expo's online `install --check` agree with this set. Router requires Linking `^8.0.12`. Each pin cleared the 14-day minimum release age on the verification date. [SDK 54 compatibility map](https://cdn.jsdelivr.net/npm/expo@54.0.38/bundledNativeModules.json) [Expo registry metadata](https://registry.npmjs.org/expo) [Router registry metadata](https://registry.npmjs.org/expo-router)

| Package | Exact pin | Published (UTC) |
| --- | --- | --- |
| `expo` | `54.0.38` | 2026-10-21 |
| `expo-constants` | `18.0.14` | 2026-08-17 |
| `expo-dev-client` | `6.0.21` | 2026-04-27 |
| `expo-file-system` | `19.0.24` | 2026-08-17 |
| `expo-linking` | `8.0.12` | 2026-04-27 |
| `expo-localization` | `17.0.9` | 2026-05-28 |
| `expo-router` | `6.0.24` | 2026-05-28 |

## Upstream changes

File System `19.0.23`, included in the `19.0.24` pin, tightened Android file operation permission checks. Its release notes also describe experience-specific cache and document roots in Android Expo Go. Router `6.0.24` fixes URL redirection and web HTML attribute sanitization. [File System notes](https://github.com/expo/expo/blob/sdk-54/packages/expo-file-system/CHANGELOG.md) [Router notes](https://github.com/expo/expo/blob/sdk-54/packages/expo-router/CHANGELOG.md)

## Dependency verification

- A clean `bun install --frozen-lockfile`, `bun run check`, all 89 Bun tests, and `git diff --check` passed. Expo's online `install --check` confirmed the package set. The Android production export yielded Hermes bytecode version 96.
- All 33 newly resolved package versions matched npm integrity metadata and met the 14-day release minimum. Zod `4.6.7`, Babel `7.29.13`, and prior security fixes remain within their parent ranges. The Expo CLI resolves patched `picomatch@4.0.4` through `^4.0.3`, replacing its patched 3.x path. The remaining 2.x parents resolve `2.3.2`. [Zod and Babel remediation](2026-12-06-patch-zod-and-babel.md) [Transitive remediation](2026-12-06-remediate-locked-dependency-advisories.md)
- On December 6, 2026, `bun audit --json` went from 35 findings to 34, with zero additions. Expo Config Plugins moved to `xcode@4.0.0`, which removed the `uuid@7.0.3` path and cleared its moderate advisory. The updated lockfile has one critical, 23 high, nine moderate, and one low finding. [Removed advisory](https://github.com/advisories/GHSA-w5hq-g745-h8pq) [Dependency update queue](../README.md#dependency-updates)

## Android verification

Verification used synthetic data in separate standalone and Expo Go containers on a disposable Android API 36 emulator. Both containers opened saved workouts from deep links, exercised all five tabs across two profiles, and switched from English to Russian and back. ImpEx exported exact session bytes to a local receiver and imported replacements through the system picker. Each container retained its selected profile and imported sessions after a cold restart. The owner's emulator and app data were preserved. No iOS simulator was available.

### Standalone upgrade

The disposable `com.ipdev.dyelry.sdk54harness` APK upgraded in place from version code 1 to 2. Android retained the initial install time, and all ten seeded files matched their pre-upgrade SHA-256 hashes. All eight unrelated workout files retained their hashes after importing a replacement session backup.

The local debug APKs used JDK 17, an embedded bundle, and disabled developer support. The harness initialized fixture translations synchronously, applied the Worklets build workaround, and omitted the Dev Client. [Android build and startup harness](2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness)

### Observed Expo Go storage paths

The official Expo Go APK upgraded from `54.0.6` to `54.0.8`. The updated local development bundle still read the seeded profiles from `host.exp.exponent/files/dyelry`. A disposable runtime probe against `54.0.8` reported the app-wide `host.exp.exponent/files/` and `host.exp.exponent/cache/` roots. Experience-specific roots remain unverified in this runtime. An inactive profile's cache-only template relocated into documents with an exact hash match and loaded after its cache copy was removed. [Expo Go SDK 54 download](https://expo.dev/go?device=false&platform=android&sdkVersion=54)
