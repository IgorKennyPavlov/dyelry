type TBabelConfigApi = {
  cache: (enabled: boolean) => void
}

process.env.EXPO_ROUTER_APP_ROOT = '../../src/app'

export default function babelConfig(api: TBabelConfigApi) {
  api.cache(true)
  return {
    presets: ['babel-preset-expo', 'nativewind/babel'],
  }
}
