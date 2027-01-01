import { AndroidConfig, withDangerousMod, XML, type ConfigPlugin } from 'expo/config-plugins'

// Expo's android.blockedPermissions would also block Metro and developer overlays in debug builds.
const blockedReleasePermissions = [
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.INTERNET',
  'android.permission.MODIFY_AUDIO_SETTINGS',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.VIBRATE',
  'android.permission.WAKE_LOCK',
  'android.permission.WRITE_EXTERNAL_STORAGE',
]

const withAndroidOfflineRelease: ConfigPlugin = (config) =>
  withDangerousMod(config, [
    'android',
    async (config) => {
      const path = `${config.modRequest.platformProjectRoot}/app/src/release/AndroidManifest.xml`
      const manifest = (await XML.readXMLAsync({
        path,
        fallback: '<manifest xmlns:android="http://schemas.android.com/apk/res/android" />',
      })) as AndroidConfig.Manifest.AndroidManifest

      const release = AndroidConfig.Manifest.ensureToolsAvailable(manifest)
      AndroidConfig.Permissions.addBlockedPermissions(release, blockedReleasePermissions)
      await AndroidConfig.Manifest.writeAndroidManifestAsync(path, release)
      return config
    },
  ])

export default withAndroidOfflineRelease
