import { AndroidConfig, withAndroidStyles, type ConfigPlugin } from 'expo/config-plugins'

const withLaunchStatusBar: ConfigPlugin = (config) =>
  withAndroidStyles(config, (config) => {
    // Keep the status icons legible on the graphite launch screen in both device themes.
    config.modResults = AndroidConfig.Styles.setStylesItem({
      xml: config.modResults,
      parent: { name: 'Theme.App.SplashScreen', parent: 'Theme.SplashScreen' },
      item: { $: { name: 'android:windowLightStatusBar' }, _: 'false' },
    })
    return config
  })

export default withLaunchStatusBar
