import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { dateText } from './evidence'
import { useGame } from './game-provider'

import { ActionButton } from '@/shared/components/action-button'

export const RefreshControl = () => {
  const { t } = useTranslation()
  const { snapshot, status, refresh, busy, disabled } = useGame()

  return (
    <View className="gap-2">
      {!!snapshot && (
        <Text className="text-content-primary">
          {t('game.checked')} · {dateText(snapshot.checked)}
        </Text>
      )}
      {!!status && <Text className="text-base text-content-primary">{status}</Text>}
      <ActionButton rounded icon="retry" tone="secondary" title={t(busy ? 'game.checking' : 'game.refresh')} onPress={refresh} disabled={disabled} />
    </View>
  )
}
