import { Header, HeaderBackButton, getHeaderTitle } from '@react-navigation/elements'
import type { NativeStackHeaderProps, NativeStackNavigationOptions } from '@react-navigation/native-stack'
import { useTranslation } from 'react-i18next'
import { Platform } from 'react-native'

const NestedStackHeader = ({ back, options, route }: NativeStackHeaderProps) => {
  const { t } = useTranslation()
  const previous = options.headerBackVisible === false ? undefined : back
  return (
    <Header
      back={previous}
      headerLeft={options.headerLeft ?? (previous ? (props) => <HeaderBackButton {...props} accessibilityLabel={t('action.back')} /> : undefined)}
      title={getHeaderTitle(options, route.name)}
    />
  )
}

// Each stack owns the status bar inset on detail screens.
// Keep the native iOS header opaque so form content starts below it.
export const nestedStackScreenOptions: NativeStackNavigationOptions =
  Platform.OS === 'android'
    ? { header: (props) => <NestedStackHeader {...props} /> }
    : { headerTransparent: false, headerBackButtonDisplayMode: 'minimal' }
