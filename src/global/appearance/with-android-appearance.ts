import { AndroidConfig, CodeGenerator, withAndroidStyles, withMainActivity, type ConfigPlugin } from 'expo/config-plugins'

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

const withNavigationBarAppearance: ConfigPlugin = (config) =>
  withMainActivity(config, (config) => {
    // React Native applies the navigation bar appearance when edge-to-edge is enabled on startup.
    config.modResults.contents = CodeGenerator.mergeContents({
      src: config.modResults.contents,
      tag: 'dyelry-navigation-bar-appearance',
      anchor: /class MainActivity : ReactActivity\(\) \{/,
      offset: 1,
      comment: '//',
      newSrc: `
  override fun onConfigurationChanged(newConfig: android.content.res.Configuration) {
    super.onConfigurationChanged(newConfig)
    updateNavigationBarAppearance()
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) updateNavigationBarAppearance()
  }

  private fun updateNavigationBarAppearance() {
    val nightMode = resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK
    androidx.core.view.WindowCompat.getInsetsController(window, window.decorView)
      .isAppearanceLightNavigationBars = nightMode != android.content.res.Configuration.UI_MODE_NIGHT_YES
  }
`,
    }).contents
    return config
  })

const withAndroidAppearance: ConfigPlugin = (config) => withNavigationBarAppearance(withLaunchStatusBar(config))

export default withAndroidAppearance
