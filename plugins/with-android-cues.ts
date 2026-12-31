import { CodeGenerator, withMainApplication, type ConfigPlugin } from 'expo/config-plugins'

// Android's local tone generator uses the media volume and needs no additional permissions.
const moduleSource = `
class WorkoutCues(private val context: com.facebook.react.bridge.ReactApplicationContext) :
  com.facebook.react.bridge.ReactContextBaseJavaModule(context) {
  override fun getName() = "WorkoutCues"

  @com.facebook.react.bridge.ReactMethod
  fun play(upper: Boolean) {
    val tone = runCatching { android.media.ToneGenerator(android.media.AudioManager.STREAM_MUSIC, 65) }.getOrNull() ?: return
    val signal = if (upper) android.media.ToneGenerator.TONE_PROP_ACK else android.media.ToneGenerator.TONE_PROP_BEEP
    try {
      tone.startTone(signal, 240)
    } finally {
      android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({ tone.release() }, 340)
    }
  }
}

class WorkoutCuesPackage : ReactPackage {
  override fun createNativeModules(context: com.facebook.react.bridge.ReactApplicationContext) =
    listOf<com.facebook.react.bridge.NativeModule>(WorkoutCues(context))
  override fun createViewManagers(context: com.facebook.react.bridge.ReactApplicationContext) =
    emptyList<com.facebook.react.uimanager.ViewManager<*, *>>()
}
`
const withAndroidCues: ConfigPlugin = (config) =>
  withMainApplication(config, (config) => {
    const app = config.modResults
    if (app.language !== 'kt') throw Error('Expected a Kotlin MainApplication')
    const linked = CodeGenerator.mergeContents({
      src: app.contents,
      tag: 'dyelry-register-cues',
      anchor: /PackageList\(this\).packages.apply \{/,
      offset: 1,
      comment: '//',
      newSrc: '          add(WorkoutCuesPackage())',
    }).contents
    app.contents = CodeGenerator.mergeContents({
      src: linked,
      tag: 'dyelry-cues',
      anchor: /^class MainApplication /,
      offset: 0,
      comment: '//',
      newSrc: moduleSource,
    }).contents
    return config
  })
export default withAndroidCues
