import MCI from '@expo/vector-icons/MaterialCommunityIcons'
import { uuid } from 'expo-modules-core'
import { router, useNavigation } from 'expo-router'
import { TabActions } from 'expo-router/react-navigation'
import { useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, type ListRenderItemInfo, Pressable, type GestureResponderEvent } from 'react-native'

import { copyTemplateToSession } from './copy-template-to-session'

import { getIntervalSeconds, getSessionInterval } from '@/global/helpers'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { ISessionProps } from '@/global/types'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

type TSessionListItemOptions = { isTemplate?: boolean }
type TSessionListItemProps = ListRenderItemInfo<ISessionProps> & TSessionListItemOptions

export const SessionListItem = (props: TSessionListItemProps) => {
  const { item: targetSession, isTemplate } = props
  const basePart = isTemplate ? 'template' : 'session'
  const { t } = useTranslation()
  const tabs = useNavigation('/(tabs)')

  const { addSession } = useSessionsStore()

  const duration = useMemo(() => {
    if (!targetSession) return 0

    const [start, end] = getSessionInterval(targetSession)

    if (!start) return 0

    return end ? Math.round(getIntervalSeconds(end, start) / 60) : 0
  }, [targetSession])

  const openSession = useCallback(() => {
    router.push({
      pathname: `/${basePart}/[sessionID]`,
      params: { sessionID: targetSession.id },
    })
  }, [targetSession.id, basePart])

  const editSession = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation()
      router.push({
        pathname: `/${basePart}/editor`,
        params: { sessionID: targetSession.id },
      })
    },
    [targetSession.id, basePart],
  )

  const targetSessionInterval = useMemo(() => getSessionInterval(targetSession), [targetSession])

  const createSession = useCallback(() => {
    if (!targetSession) return

    if (addSession(copyTemplateToSession(targetSession, uuid.v4)) === 'success') tabs.dispatch(TabActions.jumpTo('session'))
  }, [targetSession, addSession, tabs])

  if (!isTemplate) {
    const [start, end] = targetSessionInterval
    const name = targetSession.title?.trim() || t('list.session.unnamed')
    const date = start?.toLocaleDateString('ru-RU') ?? t('list.session.undated')
    const details = start && end && end >= start ? `${date} · ~${duration} ${t('min')}` : date
    return (
      <View className={listItemClasses.plaque}>
        <Pressable accessibilityRole="button" className="flex-1 min-h-[48px] justify-center gap-1 pr-2 active:opacity-60" onPress={openSession}>
          <Text className="text-content-primary text-lg font-semibold">{name}</Text>
          <Text className="text-content-primary text-base tabular-nums">{details}</Text>
        </Pressable>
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

  return (
    <Pressable className={listItemClasses.plaque} onPress={openSession}>
      <Text className="text-content-primary flex-1 pr-1">{targetSession?.title}</Text>
      {isTemplate && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('action.addSession')}
          className="w-[48px] min-h-[48px] justify-center items-center active:opacity-60"
          onPress={createSession}
        >
          <MCI name="plus" size={32} className="!text-icon-affordance" />
        </Pressable>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('action.edit')}
        className="w-[48px] min-h-[48px] justify-center items-center active:opacity-60"
        onPress={editSession}
      >
        <MCI name="pencil-circle-outline" size={32} className="!text-icon-affordance" />
      </Pressable>
    </Pressable>
  )
}
