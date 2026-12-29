import { getDefaultConfig, type MetroConfig } from 'expo/metro-config'
import type { withNativeWind as configureNativeWind } from 'nativewind/metro'
import { createRequire } from 'node:module'

// NativeWind supplies the CSS callback required by its lower-level interop types.
type TNativeWindOptions = Omit<NonNullable<Parameters<typeof configureNativeWind>[1]>, 'getCSSForPlatform'>

const require = createRequire(import.meta.url)
const withNativeWind: (config: MetroConfig, options: TNativeWindOptions) => MetroConfig = require('nativewind/metro').withNativeWind

const config = getDefaultConfig(import.meta.dirname)
export default withNativeWind(config, { input: './src/shared/styles/global.css' })
