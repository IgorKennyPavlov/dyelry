import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { useProgress } from '../progress-provider'
import { metrics } from '../report/metric'

export const MuscleMetricSelector = () => {
  const { t } = useTranslation()
  const { metric, setMetric } = useProgress()
  return (
    <View className="flex-row flex-wrap gap-1">
      {metrics.map((key) => {
        const chosen = key === metric
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen }}
            accessibilityLabel={key === 'tension' ? t('list.stats.tension') : t('progress.' + key)}
            onPress={() => setMetric(key)}
            className={`grow basis-[40%] min-h-[48px] justify-center rounded-[14px] px-1 py-2 active:opacity-70 ${chosen ? 'bg-action-primary' : 'bg-surface-menu'}`}
          >
            <Text className={`text-center font-semibold ${chosen ? 'text-action-ink' : 'text-content-primary'}`}>{t('progress.' + key)}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
