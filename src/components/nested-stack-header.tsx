import { Header, getHeaderTitle } from '@react-navigation/elements'
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack'
import { Platform } from 'react-native'

// Each stack owns the status bar inset on detail screens.
// Keep the native iOS header opaque so form content starts below it.
export const nestedStackScreenOptions: NativeStackNavigationOptions =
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
