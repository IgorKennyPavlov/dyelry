import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, Pressable } from 'react-native'
import Svg, { Circle, Line, Rect, G } from 'react-native-svg'

import { getExerciseTrends, type IExerciseReading } from './exercise-trends'

import { LoadWarning } from '@/app/components/load-warning'
import { selectSessions } from '@/app/progress/period/period'
import type { IRange } from '@/app/progress/period/period'
import { ShareButton } from '@/app/progress/sharing/share-button'
import { exerciseChart } from '@/app/progress/sharing/workload'
import { trendDuration, trendNumber, plotWidth, plotStart, plotSpan, selectedIndex, trendScale, trendWindow } from '@/app/progress/trends/trend'
import { TrendFrame } from '@/app/progress/trends/trend-frame'
import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { loadFormula } from '@/shared/body-load'
import { Sides, TrackingModes, type TTrackingMode } from '@/shared/constants'
import { groupBy } from '@/shared/group-by'
import { loadIssues } from '@/shared/load-issues'
import { configuration, type TMovements } from '@/shared/movements'
import type { ISessionProps } from '@/shared/types'

interface IChartProps {
  sessions: ISessionProps[]
  title: string
  range?: IRange
  exerciseData: TMovements
  mode?: TTrackingMode
}
const timed = ['maxWeight', 'maxTime', 'totalTime'] as const
const counted = ['maxWeight', 'maxVolume', 'totalVolume'] as const
type TMeasure = (typeof timed)[number] | (typeof counted)[number]

export const ExerciseTrendChart = ({ sessions, title, range, exerciseData, mode = TrackingModes.Reps }: IChartProps) => {
  const {
    t,
    i18n: { language },
  } = useTranslation()
  const { colors } = useAppAppearance()
  const time = mode === TrackingModes.Time
  const options = time ? timed : counted
  const [choice, setChoice] = useState<TMeasure>()
  const measure = options.find((key) => key === choice) ?? (time ? 'maxTime' : 'maxWeight')
  const [id, setId] = useState<string>()
  const rate = configuration(exerciseData, title)?.bodyWeightRate
  const points = useMemo(() => getExerciseTrends(sessions, title, mode, range, rate), [sessions, title, mode, range, rate])
  const issues = useMemo(
    () =>
      measure.endsWith('Time')
        ? []
        : loadIssues(selectSessions(sessions, range), exerciseData, { title, metric: measure === 'maxWeight' ? 'weight' : 'volume' }),
    [measure, sessions, range, exerciseData, title],
  )
  const highs = useMemo(() => {
    const readings = points.flatMap((point) => point[measure])
    const bySide = groupBy(readings, (reading) => reading.side)
    return Array.from(bySide.values(), highestReading)
  }, [points, measure])

  const index = selectedIndex(points, id)
  const selected = points[index]
  if (!selected) return null
  const window = trendWindow(points.length, index)
  const visible = points.slice(window.start, window.start + window.size)
  const values = visible.flatMap((point) => point[measure].flatMap(({ value }) => (value === null ? [] : [value])))
  const scale = trendScale(values)
  const x = (i: number) => plotStart + plotSpan * window.x(i)
  const y = (n: number) => 10 + 96 * scale.y(n)
  const number = (n: number) => trendNumber(n, language)
  const weight = (n: number | null) => (n === null ? t('progress.unavailable') : t('workout.kg', { value: number(n) }))
  const clock = (n: number | null) => (n === null ? t('progress.unavailable') : t('progress.duration', { value: trendDuration(n, language) }))
  const format = (n: number | null) =>
    n === null
      ? t('progress.unavailable')
      : measure === 'maxWeight'
        ? weight(n)
        : measure.endsWith('Time')
          ? clock(n)
          : t('units.repVolume', { value: number(n) })
  const result = (reading: IExerciseReading) =>
    [reading.side && t('enums.sides.' + reading.side.toLowerCase()), format(reading.value), reading.partial && t('trend.partial')]
      .filter(Boolean)
      .join(' ')
  const readings = selected[measure]
  const latest = points[points.length - 1]
  return (
    <View className="gap-2 rounded-[14px] border border-outline-row p-2">
      <ShareButton
        select={() => exerciseChart({ periodSessions: selectSessions(sessions, range), exerciseData, range }, title, measure, points, index, t)}
      />
      <View className="flex-row flex-wrap gap-1">
        {options.map((key) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: key === measure }}
            onPress={() => setChoice(key)}
            className={`grow shrink min-h-[48px] justify-center rounded-xl p-2 ${key === measure ? 'bg-action-primary' : 'bg-surface-menu'}`}
          >
            <Text className={`text-center font-semibold ${key === measure ? 'text-action-ink' : 'text-content-primary'}`}>{t('trend.' + key)}</Text>
          </Pressable>
        ))}
      </View>
      <LoadWarning issues={issues} progress />
      <Text className="text-content-primary">
        {t('trend.latest')} · {latest.start.toLocaleDateString(language)} · {latest[measure].map(result).join(' / ')}
      </Text>
      <Text className="text-content-primary">
        {t('trend.high')} · {highs.map(result).join(' / ')}
      </Text>
      {visible.some((point) => point[measure].length > 1) && (
        <Text className="text-content-primary">
          ● {t('enums.sides.left')} ■ {t('enums.sides.right')}
        </Text>
      )}
      <TrendFrame
        index={index}
        count={points.length}
        window={window}
        select={(i) => setId(points[i].id)}
        date={(i) => points[i].start.toLocaleDateString(language)}
        timestamp={selected.start.toLocaleString(language)}
      >
        {!!values.length && <Text className="text-content-primary">{format(scale.max)}</Text>}
        <Svg width="100%" height={116} viewBox={`0 0 ${plotWidth} 116`} preserveAspectRatio="none" pointerEvents="none">
          {[10, 58, 106].map((row) => (
            <Line key={row} x1={plotStart} x2={plotStart + plotSpan} y1={row} y2={row} stroke={colors.outline.separator} />
          ))}
          <Line x1={x(index - window.start)} x2={x(index - window.start)} y1={0} y2={116} stroke={colors.content.primary} strokeDasharray="3 3" />
          {visible.map((point, i) =>
            point[measure].map(({ side, value }) => {
              const previous = visible[i - 1]?.[measure].find((r) => r.side === side)?.value
              const color = side === Sides.Right ? colors.comparison.below : colors.tab.active
              const radius = point === selected ? 6 : 3
              return (
                <G key={JSON.stringify([point.id, side])}>
                  {value !== null && previous !== null && previous !== undefined && (
                    <Line
                      x1={x(i - 1)}
                      y1={y(previous)}
                      x2={x(i)}
                      y2={y(value)}
                      stroke={color}
                      strokeWidth={2}
                      strokeDasharray={side === Sides.Right ? '5 3' : undefined}
                    />
                  )}
                  {value !== null &&
                    (side === Sides.Right ? (
                      <Rect x={x(i) - radius} y={y(value) - radius} width={2 * radius} height={2 * radius} fill={color} />
                    ) : (
                      <Circle cx={x(i)} cy={y(value)} r={radius} fill={color} />
                    ))}
                </G>
              )
            }),
          )}
        </Svg>
        {!!values.length && scale.min !== scale.max && <Text className="text-content-primary">{format(scale.min)}</Text>}
      </TrendFrame>
      <Text accessibilityLiveRegion="polite" className="font-bold text-base text-content-primary">
        {readings.map(result).join(' / ')}
      </Text>
      {selected.sets.map((set, i) => {
        const winners = readings.filter((r) => r.setKeys.includes(set.key))
        const detail = time ? clock(set.time) : set.reps === null ? t('progress.unavailable') : t('workout.reps', { value: number(set.reps) })
        return (
          <Text key={set.key} className="text-content-primary">
            {[
              String(i + 1) + '.',
              set.side && t('enums.sides.' + set.side.toLowerCase()),
              set.bodyLoad && typeof rate === 'number' && loadFormula(set.bodyLoad, rate, language) + ' =',
              weight(set.weight),
              '×',
              detail,
              ...winners.map(
                (r) =>
                  t(measure.startsWith('max') ? 'trend.winner' : 'trend.included') + (r.side ? ' ' + t('enums.sides.' + r.side.toLowerCase()) : ''),
              ),
            ]
              .filter(Boolean)
              .join(' ')}
          </Text>
        )
      })}
    </View>
  )
}

const highestReading = (readings: IExerciseReading[]) =>
  readings.reduce((best, reading) => ((reading.value ?? -Infinity) > (best.value ?? -Infinity) ? reading : best))
