import { useFocusEffect } from '@react-navigation/native'
import { useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, Pressable, View } from 'react-native'

import { PrescriptionText } from '../prescription-text'
import type { IHistoryRow } from './set-history'
import { effortTextClasses } from '../effort-styles'

import { LoadWarning } from '@/app/components/load-warning'
import { effectiveLoad, loadFormula } from '@/shared/body-load'
import { FeelsReadable, FeelColorRoles, SidesReadable } from '@/shared/constants'
import { getCompletedSetSeconds, getIntervalSeconds } from '@/shared/helpers'
import { loadIssues } from '@/shared/load-issues'
import { configuration } from '@/shared/movements'
import { inSequence, sameSet } from '@/shared/sequences'
import { listItemClasses } from '@/shared/styles/list-item-common-styles'
import type { ISessionProps } from '@/shared/types'
import { useExerciseDataStore } from '@/store/exercise-data-store'

interface ISetListItemProps {
  session?: ISessionProps
  exerciseID: string
  selected: boolean
  row: IHistoryRow
  isTimed: boolean
  open: (row: IHistoryRow) => void
}

export const SetListItem = ({ selected, row, isTimed, open, session, exerciseID }: ISetListItemProps) => {
  const { t, i18n } = useTranslation()
  const { set, number, status, restSeconds } = row
  const liveSince = selected && status === 'details' ? undefined : row.liveSince
  const [now, setNow] = useState(() => new Date())
  useFocusEffect(
    useCallback(() => {
      if (!liveSince) return
      setNow(new Date())
      const interval = setInterval(() => setNow(new Date()), 1000)
      return () => clearInterval(interval)
    }, [liveSince]),
  )
  const rest = liveSince ? getIntervalSeconds(now, liveSince) : restSeconds
  const duration = getCompletedSetSeconds(set)
  const settings = useExerciseDataStore((state) => state.exerciseData)
  const title = session?.exercises?.find((item) => item.id === exerciseID)?.title
  const rate = title !== undefined ? configuration(settings, title)?.bodyWeightRate : undefined
  const kg = set.bodyLoad ? effectiveLoad(set.bodyLoad, rate) : undefined
  const issues = session && kg !== undefined && kg < 0 ? loadIssues([session], settings, { exerciseID, setID: set.id }) : []
  const ref = { exerciseID, setID: set.id }
  const sequence = session && inSequence(session, ref)
  const position = sequence?.order.find((p) => sameSet(p, ref))

  const context =
    sequence &&
    position &&
    [
      sequence.title,
      position.round && t('sequence.round') + ' ' + position.round,
      ...sequence.groups.filter((g) => position.groups.includes(g.id) && g.title !== sequence.title).map((g) => g.title),
    ]
      .filter(Boolean)
      .join(' · ')
  const metrics = [
    kg !== undefined && t('workout.kg', { value: Number(kg.toPrecision(12)) }),
    set.weight !== undefined && set.weight !== null && t('workout.kg', { value: set.weight }),
    !isTimed && set.reps !== undefined && set.reps !== null && t('workout.reps', { value: set.reps }),
    set.side && t(SidesReadable.get(set.side) ?? ''),
    duration !== undefined && t('units.seconds', { value: isTimed ? Math.round(duration) : Math.floor(duration) }),
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <View
      className={
        issues.length
          ? `${listItemClasses.plaqueLayout} border-action-danger`
          : selected
            ? `${listItemClasses.plaqueLayout} border-field-checked bg-surface-autocomplete`
            : listItemClasses.plaque
      }
    >
      <Pressable
        accessibilityState={{ selected }}
        accessibilityRole="button"
        className="flex-1 min-h-[48px] flex-row items-center"
        onPress={() => open(row)}
      >
        <Text className="text-lg font-bold text-content-primary pr-3 tabular-nums">#{number}</Text>
        <View className="flex-1">
          <Text className="text-content-primary text-base font-bold">{t(`workout.${status}`)}</Text>
          {!!context && <Text className="text-content-primary text-base">{context}</Text>}
          <PrescriptionText value={set.prescription} />
          {!!metrics && <Text className="text-content-primary text-base tabular-nums">{metrics}</Text>}
          {set.bodyLoad && (
            <Text className="text-content-primary text-base tabular-nums">
              {typeof rate === 'number' ? loadFormula(set.bodyLoad, rate, i18n.language) : t('bodyweight.unavailable')}
            </Text>
          )}
          <View className="flex-row flex-wrap gap-x-3">
            {set.feels !== undefined && <Text className={effortTextClasses[FeelColorRoles[set.feels]]}>{t(FeelsReadable.get(set.feels) ?? '')}</Text>}
            {rest !== undefined && rest >= 0 && (
              <Text className={liveSince ? 'text-timer-rest' : 'text-content-primary'}>
                {t('workout.rest')}{' '}
                {rest >= 86400
                  ? t('workout.days', { days: Math.floor(rest / 86400), hours: Math.floor(rest / 3600) % 24 })
                  : rest >= 3600
                    ? t('workout.hours', { hours: Math.floor(rest / 3600), minutes: Math.floor(rest / 60) % 60 })
                    : rest >= 60
                      ? t('workout.minutes', { minutes: Math.floor(rest / 60), seconds: rest % 60 })
                      : t('units.seconds', { value: rest })}
              </Text>
            )}
          </View>
        </View>
      </Pressable>
      <LoadWarning issues={issues} />
    </View>
  )
}
