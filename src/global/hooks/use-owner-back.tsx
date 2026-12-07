import { useFocusEffect } from 'expo-router'
import { HeaderBackButton, useNavigationState } from 'expo-router/react-navigation'
import type { HeaderBackButtonProps } from 'expo-router/react-navigation'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { BackHandler } from 'react-native'

export const useOwnerBack = (closeToOwner: () => void) => {
  const { t } = useTranslation()
  // A link received while the app is open can enter a stack without its anchor.
  const needsFallback = useNavigationState((state) => state.index === 0)

  useFocusEffect(
    useCallback(() => {
      if (!needsFallback) return

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        closeToOwner()
        return true
      })
      return () => subscription.remove()
    }, [closeToOwner, needsFallback]),
  )

  const renderBackButton = useCallback(
    ({ tintColor }: Pick<HeaderBackButtonProps, 'tintColor'>) => (
      <HeaderBackButton accessibilityLabel={t('action.back')} displayMode="minimal" onPress={closeToOwner} tintColor={tintColor} />
    ),
    [closeToOwner, t],
  )

  return needsFallback ? renderBackButton : undefined
}
