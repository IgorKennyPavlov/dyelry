import { useFocusEffect, useRoute } from 'expo-router'
import { HeaderBackButton, useNavigationState } from 'expo-router/react-navigation'
import type { HeaderBackButtonProps } from 'expo-router/react-navigation'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { BackHandler } from 'react-native'

interface IOwnerRoute {
  name: string
  params?: Readonly<Record<string, string>>
}

type TRouteParams = Record<string, Record<string, unknown> | undefined>

export const useOwnerBack = (closeToOwner: () => void, owner?: IOwnerRoute, enabled = true) => {
  const { t } = useTranslation()
  const { key } = useRoute()
  const needsFallback = useNavigationState<TRouteParams, boolean>((state) => {
    if (!enabled) return false
    if (!owner) return state.index === 0

    // A direct link can leave the list or a different record immediately below this screen.
    const previous = state.routes[state.routes.findIndex((route) => route.key === key) - 1]
    return previous?.name !== owner.name || Object.entries(owner.params ?? {}).some(([name, id]) => previous.params?.[name] !== id)
  })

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
