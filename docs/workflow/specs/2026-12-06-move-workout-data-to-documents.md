# Move workout data to persistent storage

This historical upgrade describes the retired name-based layout. [UUID profile storage](2026-12-30-isolate-profile-storage.md) replaces the paths, cache discovery and deletion procedure below.

## Historical layout

The user index, saved sessions, templates, and Exercise Data survive app upgrades and cache-only clears. DYELry stores them at `Paths.document/dyelry/<key>/<key>.json`. The user index uses `users`, the default workout stores use their collection names, and per-profile keys append the username with spaces replaced by underscores. Each operation stays bound to its original key. [Store keys](../../../src/store/keys.ts) [Storage adapter](../../../src/store/store-files.ts)

## Upgrade and recovery

- On startup, resolve the user index and discover legacy workout files, including default stores and inactive profiles. Recognize per-profile cache directories by their store key and matching current or previous file. Load the selected profile’s workouts after the discovery pass.
- The document-side current file is authoritative. If it is missing, try its document-side `.previous` file. If both are missing, look for the legacy cache-side current file, then its `.previous` file. Validation errors surface for the affected key. Treat `.pending` as transient staging. A fresh empty store is created only when no current or previous file exists in either location.
- The user-index or workout reader validates a legacy source before the adapter stages and verifies a byte-for-byte copy in documents. The workout reader handles any subsequent version conversion. Relocation leaves the legacy cache copy available until cache clearing or profile deletion.
- File resolution and publication run synchronously. Hydration surfaces failures and offers a retry. A failed workout load blocks ordinary writes to that key until it is successfully loaded or replaced with a validated backup. Exports share the document-backed file and imports use a disposable picker copy. [Hydration](../../../src/shared/hooks/use-hydrated.ts) [Workout format contract](2026-12-07-track-tension-time.md#workout-file-version-2) [Import and export](../../../src/store/file-system.ts)

## Profile deletion

Verify recovery copies of the profile’s recognized files in documents before removing its cache files, then its document files. The newly published user index commits the deletion. If the authoritative index still contains the profile, recovery restores the files before access to the affected keys. If the deletion committed, recovery discards the staged copies. A failed cleanup can retry on the next load. Other profiles and default stores are preserved. Profiles that share a legacy key retain the shared files until the last profile using the key is deleted. An import started before a profile was deleted cannot recreate its files, even if the name is reused. [Deletion transaction](../../../src/store/store-files.ts) [Profile index](../../../src/store/users-store.ts) [Workout store persistence](../../../src/store/create-workout-store.ts)

## Verification

- `bun install --frozen-lockfile`, `bun run check`, all 89 Bun tests, and `git diff --check` passed. Tests cover file precedence, exact bytes and versions, malformed input, interruption and retry, profile routing and deletion, and backup flows. [Storage tests](../../../tests/integration/workout-migration.test.ts)
- Android Expo Go 54.0.6 on API 36 relocated default and inactive stores, including a cache-only `.previous` template. Android Settings reported zero cache bytes after clearing. The selected profile survived a cold restart, and the inactive profile loaded all three collections on its first open. A system-picker import and a local share receiver verified the exported version 1 JSON by SHA-256.
- A disposable standalone debug APK upgraded in place. All ten document files matched the pre-upgrade cache bytes. Both profiles loaded after a cache-only clear. Confirmed deletion removed the profile and a leftover cache copy, and the other profile and default stores survived restart.
- A follow-up standalone APK injected a failure publishing `users.pending`. The live index and the other 19 fixture files matched their original SHA-256 values after rollback. Retrying deletion removed both copies of the profile’s workout files, and a cold restart preserved the result.

## Android build and startup harness

Android verification used a secondary emulator user and a disposable standalone application ID. The standalone projects used `debuggableVariants = []` to package the JavaScript bundle in the debug APK. They ran with developer support disabled and the dev client omitted. Expo Go and standalone storage were exercised in separate containers. No iOS simulator was available.

- Local standalone builds used Android Studio’s JDK 17, Gradle 8.14.3, platform `android-36`, build-tools 35.0.0 and 36.0.0, NDK 27.1.12297006, and CMake 3.22.1.
- Reanimated’s debug build looked for `libworklets.so` in Worklets’ `build/intermediates/cmake/debug/obj/arm64-v8a/`. Worklets actually produced it under `build/intermediates/cxx/Debug/<hash>/obj/arm64-v8a/`. In the disposable project, assemble `:react-native-worklets:assembleDebug` for `arm64-v8a` first, then link the expected file path to the compiled library before running `:app:assembleDebug`. This workaround was applied only to generated build files.
- The standalone baseline reproduced a crash during asynchronous translation startup. The disposable baseline and upgrade bundles both initialized fixture English translations synchronously. The deletion follow-up also used a test-only failure hook. Those results cover native storage behavior under the harness. The [translation upgrade](2026-12-06-upgrade-translation-dependencies.md#startup-diagnosis) later reproduced and fixed the startup race using the application's real locale bundles.
