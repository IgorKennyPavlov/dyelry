import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import Svg, { G, Line, Rect } from 'react-native-svg'

import type { TMetric } from './metric'
import { muscleBars, readings } from './muscle-bars'
import { getMuscleTrends, type IMuscleBucket } from './muscle-trends'
import { midnight, type IRange } from './period'
import { plotWidth, trendNumber } from './trend'
import { TrendFrame } from './trend-frame'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import type { TMuscle } from '@/global/constants'
import type { ISessionProps, IExerciseDataProps } from '@/global/types'

interface ISelection {
  series: ReturnType<typeof getMuscleTrends>
  index: number
}
interface IChartProps {
  muscle: TMuscle
  sessions: ISessionProps[]
  exerciseData: Record<string, IExerciseDataProps>
  range?: IRange
  metric: TMetric
}

export const MuscleChart = ({ muscle, sessions, exerciseData, range, metric }: IChartProps) => {
  const {
    t,
    i18n: { language },
  } = useTranslation()
  const { colors } = useAppAppearance()
  const series = useMemo(() => getMuscleTrends(sessions, exerciseData, muscle, range), [sessions, exerciseData, muscle, range])
  const [selection, setSelection] = useState<ISelection>()
  if (!series) return <Text className="text-content-primary">{t('progress.empty')}</Text>
  const { index, window, bars, scale, y, baseline, selected } = muscleBars(series, metric, selection?.series === series ? selection.index : undefined)
  const date = (bucket: IMuscleBucket) => bucket.from.toLocaleDateString(language)
  const timestamp = [
    date(selected),
    series.unit !== 'day' && midnight(selected.until, -1).toLocaleDateString(language),
    selected.partial && t('trend.partial'),
  ]
    .filter(Boolean)
    .join(' - ')
  const format = (value: number | null) => {
    if (value === null) return t('progress.unavailable')
    const number = trendNumber(value, language)
    return metric === 'sets' ? number : t(metric === 'volume' ? 'units.repVolume' : 'units.seconds', { value: number })
  }
  const result = (work: IMuscleBucket['total']) =>
    readings(work, metric)
      .map((value, i) => (metric === 'sets' ? format(value) : t(i ? 'enums.sides.right' : 'enums.sides.left') + ' ' + format(value)))
      .join(' / ')
  const ink = colors.content.primary
  return (
    <View className="gap-2 rounded-[14px] border border-outline-row p-2">
      <Text className="font-semibold text-content-primary">
        {t('progress.' + metric)} · {t('trend.' + series.unit)}
      </Text>
      <Text className="text-content-primary">
        {[
          metric !== 'sets' && '■ ' + t('enums.sides.left') + ' □ ' + t('enums.sides.right'),
          bars.some(({ bucket }) => bucket.partial) && '* ' + t('trend.partial'),
          '× ' + t('progress.unavailable'),
          '· ' + t('trend.rest'),
        ]
          .filter(Boolean)
          .join('   ')}
      </Text>
      <TrendFrame
        interval
        index={index}
        count={series.length}
        window={window}
        select={(index) => setSelection({ series, index })}
        date={(i) => date(series.at(i)!)}
        timestamp={timestamp}
      >
        <Text className="text-content-primary">{format(scale.max)}</Text>
        <Svg width="100%" height={136} viewBox={`0 0 ${plotWidth} 136`} preserveAspectRatio="none" pointerEvents="none">
          <Line x1={0} x2={plotWidth} y1={baseline} y2={baseline} stroke={ink} />
          {bars.map(({ bucket, x, values }) => (
            <G key={bucket.id}>
              {bucket === selected && <Rect x={x - 9} width={18} height={134} stroke={ink} fill="none" rx={3} />}
              {bucket.partial && (
                <G stroke={ink}>
                  <Line x1={x - 4} x2={x + 4} y1={117} y2={125} />
                  <Line x1={x + 4} x2={x - 4} y1={117} y2={125} />
                  <Line x1={x} x2={x} y1={115} y2={127} />
                </G>
              )}
              {!bucket.sessions.length ? (
                <Rect x={x - 2} y={baseline - 2} width={4} height={4} rx={2} fill={ink} />
              ) : (
                values.map((value, i) => {
                  const center = x + (values.length === 1 ? 0 : i ? 4 : -4)
                  const width = values.length === 1 ? 12 : 6
                  if (value === null)
                    return (
                      <G key={i} stroke={ink}>
                        <Line x1={center - 3} x2={center + 3} y1={baseline - 4} y2={baseline + 4} />
                        <Line x1={center + 3} x2={center - 3} y1={baseline - 4} y2={baseline + 4} />
                      </G>
                    )
                  const height = Math.max(2, Math.abs(y(value) - baseline))
                  return (
                    <Rect
                      key={i}
                      x={center - width / 2}
                      y={value < 0 ? baseline : baseline - height}
                      width={width}
                      height={height}
                      fill={i ? 'none' : colors.tab.active}
                      stroke={i ? ink : colors.tab.active}
                    />
                  )
                })
              )}
            </G>
          ))}
        </Svg>
        {scale.min !== scale.max && <Text className="text-content-primary">{format(scale.min)}</Text>}
      </TrendFrame>
      <Text accessibilityLiveRegion="polite" className="font-bold text-base text-content-primary">
        {selected.sessions.length ? result(selected.total) : t('trend.rest')}
      </Text>
      {selected.sessions.map((session) => (
        <Text key={session.id} className="text-content-primary">
          {[session.title, session.start.toLocaleString(language), result(session)].filter(Boolean).join(' · ')}
        </Text>
      ))}
    </View>
  )
}
