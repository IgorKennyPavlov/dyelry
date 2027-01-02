import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import Svg from 'react-native-svg'

import { Figure } from './figure'
import type { IMuscleState } from './muscle-half'
import { metricValue, type TMetric } from '../report/metric'

interface IMapProps extends Omit<IMuscleState, 'maximum'> {
  metric: TMetric | 'xp'
  maxHeight?: number
}
export const scaleMaximum = (results: IMuscleState['results']) =>
  Math.max(
    0,
    ...Array.from(results.values())
      .flat()
      .map((n) => n ?? 0),
  )

export const MuscleMap = ({ results, metric, selection, open, maxHeight }: IMapProps) => {
  const { t, i18n } = useTranslation()
  const maximum = scaleMaximum(results)
  const label =
    metric === 'xp'
      ? Math.round(maximum).toLocaleString(i18n.language) + ' XP'
      : metricValue(
          { sets: maximum, volume: [maximum, maximum], exposure: [maximum, maximum], tension: [maximum, maximum] },
          metric,
          i18n.language,
          t,
        )
  return (
    <>
      <View
        className="self-center w-full max-w-[356px]"
        style={{ aspectRatio: 474 / 475, maxHeight }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Svg width="100%" height="100%" viewBox="0 0 474 475">
          <Figure maximum={maximum} results={results} selection={selection} open={open} />
        </Svg>
      </View>
      <Text className="text-center text-content-primary">
        {t('progress.scale', { metric: metric === 'xp' ? 'XP' : t('progress.' + metric), value: label })}
      </Text>
    </>
  )
}
