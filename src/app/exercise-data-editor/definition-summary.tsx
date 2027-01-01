import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { MusclesReadable } from '@/shared/constants'
import type { IDefinition } from '@/shared/movements'

export const DefinitionSummary = ({ title, settings }: IDefinition) => {
  const { t } = useTranslation()
  const info =
    settings &&
    [
      t(settings.trackingMode === 'Time' ? 'tracking.time' : 'tracking.reps'),
      t(settings.unilateral ? 'label.unilateral' : 'library.bilateral'),
      t('rename.tension', { value: settings.tensionPercentage }),
      typeof settings.bodyWeightRate === 'number' ? t('rename.body', { value: settings.bodyWeightRate }) : t('setEntry.weight'),
    ].join(' · ')

  const shares =
    settings &&
    Array.from(MusclesReadable).flatMap(([key, name]) => {
      const v = settings.loadingDistribution[key]
      return v === undefined ? [] : [t(name) + ' ' + (v === null ? '' : v + '%')]
    })

  return (
    <View className="rounded-xl border border-outline-field p-3 gap-1">
      <Text className="text-lg font-bold text-content-primary">{title}</Text>
      <Text className="text-base text-content-primary">{info ?? t('rename.absent')}</Text>
      {!!shares?.length && <Text className="text-base text-content-primary">{shares.join(' · ')}</Text>}
    </View>
  )
}
