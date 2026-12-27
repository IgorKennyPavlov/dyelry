import { AndroidConfig, withDangerousMod, XML, type ConfigPlugin } from 'expo/config-plugins'

// Expo's android.blockedPermissions also affects debug builds, which need Metro.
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
      AndroidConfig.Permissions.addBlockedPermissions(release, ['android.permission.INTERNET'])
      await AndroidConfig.Manifest.writeAndroidManifestAsync(path, release)
      return config
    },
  ])

export default withAndroidOfflineRelease
