import type { Stack } from 'expo-router'
import { Header, getHeaderTitle } from 'expo-router/react-navigation'
import { cssInterop } from 'nativewind'
import type { ComponentProps } from 'react'
import { Platform } from 'react-native'

const StyledHeader = cssInterop(Header, { className: 'headerStyle' })

// The Android tab header accounts for the status bar inset.
// Keep the native iOS header opaque so form content starts below it.
export const nestedStackScreenOptions: ComponentProps<typeof Stack>['screenOptions'] =
  Platform.OS === 'android'
    ? {
        header: ({ back, options, route }) => (
          <StyledHeader
            className="h-[56px]"
            back={options.headerBackVisible === false ? undefined : back}
            headerLeft={options.headerLeft}
            title={getHeaderTitle(options, route.name)}
            headerStatusBarHeight={0}
          />
        ),
      }
    : { headerTransparent: false }
