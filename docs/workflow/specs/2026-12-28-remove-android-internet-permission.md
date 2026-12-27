# Remove internet access from Android releases

Android preview and production builds use the release variant. Its merged manifest omits `android.permission.INTERNET`. Debug and debugOptimized retain the permission for Metro. Android backup settings and user-initiated import and export are unchanged.

The [Expo config](../../../app.json) runs the [release manifest plugin](../../../src/global/with-android-offline-release.ts) during prebuild. It adds a [removal rule](https://developer.android.com/build/manage-manifests#node_markers) to `app/src/release/AndroidManifest.xml`. The shared manifest and expo-file-system both request internet access, so check the merged manifest for the selected variant.

## Verification

Clean and incremental Android prebuilds produced one removal rule and preserved an existing release attribute. Android's manifest merger combined the generated manifests with expo-file-system. Only `INTERNET` disappeared in release. Both debug variants retained it and all variants kept `allowBackup` enabled.

To repeat the check with the complete dependency tree, run `./gradlew :app:processReleaseMainManifest :app:processDebugMainManifest` in the generated Android directory and inspect each variant's merged manifest.
