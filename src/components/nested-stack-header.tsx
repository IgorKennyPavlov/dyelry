import type { Stack } from 'expo-router'
import { Header, getHeaderTitle } from 'expo-router/react-navigation'
import type { ComponentProps } from 'react'
import { Platform } from 'react-native'

// The Android tab header accounts for the status bar inset.
// Keep the native iOS header opaque so form content starts below it.
export const nestedStackScreenOptions: ComponentProps<typeof Stack>['screenOptions'] =
  Platform.OS === 'android'
    ? {
        header: ({ back, options, route }) => (
          <Header
            back={options.headerBackVisible === false ? undefined : back}
            headerLeft={options.headerLeft}
            title={getHeaderTitle(options, route.name)}
            headerStatusBarHeight={0}
            headerStyle={{ height: 60 }}
          />
        ),
      }
    : { headerTransparent: false, headerBackButtonDisplayMode: 'minimal' }
