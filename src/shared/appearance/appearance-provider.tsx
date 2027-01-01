import { DarkTheme, DefaultTheme } from '@react-navigation/native'
import { NavigationBar } from 'expo-navigation-bar'
import { vars } from 'nativewind'
import { createContext, use, type PropsWithChildren } from 'react'
import { useColorScheme, View } from 'react-native'

import './appearance-preference'
import { darkColors } from '@/shared/styles/dark-colors'
import { lightColors } from '@/shared/styles/light-colors'
import { paletteVariableName } from '@/shared/styles/palette-variables'
import { updateSettings, useAppSettings, type TAppearancePreference } from '@/store/app-settings'

type TAppearance = 'light' | 'dark'

const themes = {
  light: { palette: lightColors, navigation: DefaultTheme },
  dark: { palette: darkColors, navigation: DarkTheme },
}

const makeTheme = (appearance: TAppearance) => {
  const { palette, navigation } = themes[appearance]
  return {
    palette,
    variables: vars(
      Object.fromEntries(
        Object.entries(palette).flatMap(([group, roles]) => Object.entries(roles).map(([role, color]) => [paletteVariableName(group, role), color])),
      ),
    ),
    navigation: {
      ...navigation,
      colors: {
        ...navigation.colors,
        background: palette.surface.app,
        card: palette.surface.autocomplete,
        text: palette.content.primary,
        border: palette.outline.separator,
        primary: palette.tab.active,
      },
    },
  }
}

const appThemes = { light: makeTheme('light'), dark: makeTheme('dark') }

interface IAppearanceSelection {
  preference: TAppearancePreference
}

interface IAppearanceContext extends IAppearanceSelection {
  appearance: TAppearance
  navigation: typeof DefaultTheme
  colors: (typeof themes)[TAppearance]['palette']
  changeAppearance: (selection: TAppearancePreference) => Promise<void>
}

const AppearanceContext = createContext<IAppearanceContext | undefined>(undefined)

export const useAppAppearance = () => {
  const context = use(AppearanceContext)
  if (!context) throw new Error('AppearanceProvider is missing')
  return context
}

export const AppearanceProvider = ({ children }: PropsWithChildren) => {
  const preference = useAppSettings((state) => state.settings.appearance)
  const nativeAppearance = useColorScheme()
  const appearance = preference === 'system' ? (nativeAppearance ?? 'light') : preference
  const { palette, variables, navigation } = appThemes[appearance]

  const changeAppearance = async (next: TAppearancePreference) => updateSettings({ appearance: next })
  return (
    <AppearanceContext value={{ preference, appearance, colors: palette, navigation, changeAppearance }}>
      <NavigationBar style={appearance === 'dark' ? 'light' : 'dark'} />
      <View className="flex-1 bg-surface-app" style={variables}>
        {children}
      </View>
    </AppearanceContext>
  )
}
