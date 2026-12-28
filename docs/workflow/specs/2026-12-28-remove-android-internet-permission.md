# Remove unnecessary Android release permissions

Android preview and production builds use the release variant. The [Expo config](../../../app.json) runs the [release manifest plugin](../../../src/global/with-android-offline-release.ts) during prebuild. It adds [removal rules](https://developer.android.com/build/manage-manifests#node_markers) to `app/src/release/AndroidManifest.xml` for permissions requested by the Expo template or its libraries.

| Removed permission | Reason |
| --- | --- |
| `INTERNET` | The app bundles its assets and works offline. |
| `SYSTEM_ALERT_WINDOW` | The app has no overlays over other apps. |
| `VIBRATE` | The app never requests vibration. |
| `READ_EXTERNAL_STORAGE` | [Import](../../../src/store/persistent-store/file-system.ts) uses the system document picker and reads a cache copy of the selected file. |
| `WRITE_EXTERNAL_STORAGE` | The app [stores workouts privately](../../../src/store/persistent-store/store-files.ts). Export grants the chosen recipient temporary read access to one file. |

Keep AndroidX's app-specific `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` for protected broadcasts. Debug builds retain access to Metro and developer overlays. Android backup settings are unchanged.

## Verification

- Clean and incremental Android prebuilds produced the same five removal rules. The plugin preserves unrelated release attributes.
- Built the ARM64 release and merged the debug manifest with `./gradlew -PreactNativeArchitectures=arm64-v8a :app:assembleRelease :app:processDebugMainManifest`. The debug manifest retained all five permissions. Both `aapt dump permissions` on the signed release APK and Android's installed package report listed only the AndroidX signature permission.
- On an offline Fold7 emulator (API 36, cover display), imported synthetic version 2 backups for Sessions, Templates and Exercise Data through the system picker. After a cold restart, exported all three via the Android share sheet. A separate app with no requested permissions received all three files byte for byte. The originals in Downloads were unchanged.
