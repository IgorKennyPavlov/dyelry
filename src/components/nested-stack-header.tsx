import type { Stack } from 'expo-router'
import { Header, getHeaderTitle } from 'expo-router/react-navigation'
import type { ComponentProps } from 'react'
import { Platform } from 'react-native'

// Each stack owns the status bar inset on detail screens.
// Keep the native iOS header opaque so form content starts below it.
export const nestedStackScreenOptions: ComponentProps<typeof Stack>['screenOptions'] =
  Platform.OS === 'android'
    ? {
        header: ({ back, options, route }) => (
          <Header
            back={options.headerBackVisible === false ? undefined : back}
            headerLeft={options.headerLeft}
            title={getHeaderTitle(options, route.name)}
          />
        ),
      }
    : { headerTransparent: false, headerBackButtonDisplayMode: 'minimal' }
