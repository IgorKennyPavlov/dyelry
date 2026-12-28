import MCI from '@expo/vector-icons/MaterialCommunityIcons'
import { useRouter } from 'expo-router'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, type ListRenderItemInfo, Pressable, type GestureResponderEvent } from 'react-native'

import { LoadWarning } from '@/components/load-warning'
import { getIntervalSeconds, getSessionInterval } from '@/global/helpers'
import { loadIssues } from '@/global/load-issues'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { ISessionProps } from '@/global/types'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'

type TSessionRow = ListRenderItemInfo<ISessionProps> & TSelection
type TSelection = { selected: boolean; inPane: boolean }
export const SessionListItem = ({ item: targetSession, selected, inPane }: TSessionRow) => {
  const router = useRouter()
  const settings = useExerciseDataStore((state) => state.exerciseData)
  const issues = useMemo(() => loadIssues([targetSession], settings), [targetSession, settings])
  const { t } = useTranslation()
  const duration = useMemo(() => {
    if (!targetSession) return 0

    const [start, end] = getSessionInterval(targetSession)

    if (!start) return 0

    return end ? Math.round(getIntervalSeconds(end, start) / 60) : 0
  }, [targetSession])

  const openSession = useCallback(() => {
    if (selected) return
    const navigate = inPane ? router.replace : router.push
    navigate({
      pathname: '/session/[sessionID]',
      params: { sessionID: targetSession.id },
    })
  }, [selected, inPane, router, targetSession.id])

  const editSession = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation()
      router.push({
        pathname: '/session/editor',
        params: { sessionID: targetSession.id },
      })
    },
    [router, targetSession.id],
  )

  const targetSessionInterval = useMemo(() => getSessionInterval(targetSession), [targetSession])

  const [start, end] = targetSessionInterval
  const name = targetSession.title?.trim() || t('list.session.unnamed')
  const date = start?.toLocaleDateString('ru-RU') ?? t('list.session.undated')
  const details = start && end && end >= start ? `${date} · ~${duration} ${t('min')}` : date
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
        className="flex-1 min-h-[48px] justify-center gap-1 pr-2 active:opacity-60"
        onPress={openSession}
      >
        <Text className="text-content-primary text-lg font-semibold">{name}</Text>
        <Text className="text-content-primary text-base tabular-nums">{details}</Text>
      </Pressable>
      <LoadWarning issues={issues} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('action.edit')} ${name}, ${details}`}
        className="w-[48px] min-h-[48px] items-center justify-center active:opacity-60"
        onPress={editSession}
      >
        <MCI name="pencil-circle-outline" size={32} className="!text-icon-affordance" />
      </Pressable>
    </View>
  )
}
