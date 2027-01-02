import type { PropsWithChildren } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { dateText } from './evidence'
import { useGame } from './game-provider'

import { ActionIcon } from '@/shared/components/action-icon'

export const RefreshControl = ({ children }: PropsWithChildren) => {
  const { t } = useTranslation()
  const { snapshot, status, refresh, busy, disabled } = useGame()

  return (
    <View className="flex-row items-center gap-2">
      <View className="flex-1 gap-1">
        {children}
        {snapshot && (
          <Text className="text-content-primary">
            {t('game.checked')} · {dateText(snapshot.checked)}
          </Text>
        )}
        {!!status && <Text className="text-base text-content-primary">{status}</Text>}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(busy ? 'game.checking' : 'game.refresh')}
        accessibilityState={{ busy, disabled }}
        disabled={disabled}
        onPress={refresh}
        className="w-[48px] h-[48px] items-center justify-center rounded-xl bg-action-secondary active:opacity-70 disabled:opacity-60"
      >
        {busy ? <ActivityIndicator /> : <ActionIcon name="retry" size={24} className="!text-content-primary" />}
      </Pressable>
    </View>
  )
}
