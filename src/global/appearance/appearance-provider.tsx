import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation'
import { vars } from 'nativewind'
import { createContext, use, useRef, useState, type PropsWithChildren } from 'react'
import { useColorScheme, View } from 'react-native'

import { appearanceReady, applyNativeAppearance, saveAppearance, type TAppearancePreference } from './appearance-preference'

import { attempt, attemptAsync } from '@/global/attempt'
import { darkColors } from '@/global/styles/dark-colors'
import { lightColors } from '@/global/styles/light-colors'
import { paletteVariableName } from '@/global/styles/palette-variables'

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
        text: appearance === 'dark' ? palette.content.primary : navigation.colors.text,
        border: appearance === 'dark' ? palette.outline.separator : navigation.colors.border,
        primary: appearance === 'dark' ? palette.tab.active : navigation.colors.primary,
      },
    },
  }
}

const appThemes = { light: makeTheme('light'), dark: makeTheme('dark') }

interface IAppearanceSelection {
  preference: TAppearancePreference
  saving: boolean
}

interface IAppearanceContext extends IAppearanceSelection {
  appearance: TAppearance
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
  const initialPreference = use(appearanceReady)
  const [selection, setSelection] = useState<IAppearanceSelection>({ preference: initialPreference, saving: false })
  const current = useRef(selection)
  const { preference } = selection
  const nativeAppearance = useColorScheme()
  const appearance = preference === 'system' ? (nativeAppearance ?? 'light') : preference
  const { palette, variables, navigation } = appThemes[appearance]

  const changeAppearance = async (next: TAppearancePreference) => {
    const previous = current.current
    if (previous.saving || next === previous.preference) return

    current.current = { preference: next, saving: true }
    setSelection(current.current)
    const saved = await attemptAsync(() => {
      applyNativeAppearance(next)
      return saveAppearance(next)
    })
    const restored = saved.ok ? undefined : attempt(() => applyNativeAppearance(previous.preference))

    current.current = { preference: saved.ok ? next : previous.preference, saving: false }
    setSelection(current.current)
    if (restored?.ok === false) throw restored.error
    if (!saved.ok) throw saved.error
  }

  return (
    <AppearanceContext value={{ ...selection, appearance, colors: palette, changeAppearance }}>
      <ThemeProvider value={navigation}>
        <View className="flex-1 bg-surface-app" style={variables}>
          {children}
        </View>
      </ThemeProvider>
    </AppearanceContext>
  )
}
