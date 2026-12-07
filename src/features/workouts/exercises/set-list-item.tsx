import { useFocusEffect, router } from 'expo-router'
import type { RefObject } from 'react'
import { useRef, useState, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, type ListRenderItemInfo, Pressable } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { FeelsReadable, FeelColorRoles } from '@/global/constants'
import { getIntervalSeconds, reduceSeconds, getExerciseInterval } from '@/global/helpers'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { ISessionProps, IExerciseProps, ISetProps } from '@/global/types'
import { TEMPLATES, SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

type TSetListItemContext = {
  sessionID: string
  exerciseID: string
  isTemplate?: boolean
}

type TSetListItemProps = ListRenderItemInfo<ISetProps> & TSetListItemContext

export const SetListItem = (props: TSetListItemProps) => {
  const { colors } = useAppAppearance()
  const { item: targetSet, sessionID, exerciseID, isTemplate } = props
  const { t } = useTranslation()

  const storeKey = isTemplate ? TEMPLATES : SESSIONS
  const useStore = isTemplate ? useTemplatesStore : useSessionsStore

  const store = useStore()
  const sessions = (store as unknown as Record<string, unknown>)[storeKey] as ISessionProps[]

  const targetSession = useMemo(() => sessions.find((s: ISessionProps) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e: IExerciseProps) => e.id === exerciseID), [targetSession, exerciseID])

  const intervalId: RefObject<number | null> = useRef(null)
  const [rest, setRest] = useState('--')

  const duration = useMemo(() => {
    if (!targetSet) return 0

    const { start, end } = targetSet

    if (!start) return 0

    return end ? Math.round(getIntervalSeconds(end, start)) : 0
  }, [targetSet])

  useFocusEffect(
    useCallback(() => {
      if (!targetSession?.exercises || !targetExercise?.sets?.length || !targetSet.end) return

      const targetSetIdx = targetExercise.sets.indexOf(targetSet)
      const nextSet = targetExercise.sets[targetSetIdx + 1]

      if (nextSet?.start) {
        const interval = getIntervalSeconds(nextSet.start, targetSet.end)
        setRest(reduceSeconds(interval))
        return
      }

      const targetExerciseIdx = targetSession.exercises.indexOf(targetExercise)
      const nextExercise = targetSession.exercises[targetExerciseIdx + 1]
      const nextExerciseFirstSet = nextExercise?.sets?.[0]

      if (nextExerciseFirstSet?.start) {
        const interval = getIntervalSeconds(nextExerciseFirstSet.start, targetSet.end)
        setRest(reduceSeconds(interval))
        return
      }

      const targetSessionIdx = sessions.indexOf(targetSession)
      const nextSession = sessions[targetSessionIdx + 1]
      const nextSessionFirstSet = nextSession?.exercises?.[0]?.sets?.[0]

      if (nextSessionFirstSet?.start) {
        const interval = getIntervalSeconds(nextSessionFirstSet.start, targetSet.end)
        setRest(reduceSeconds(interval))
        return
      }

      intervalId.current = window.setInterval(() => {
        const seconds = getIntervalSeconds(new Date(), targetSet.end as Date)
        setRest(reduceSeconds(seconds))
      }, 1000)

      return () => clearInterval(intervalId.current as number)
    }, [sessions, targetExercise, targetSession, targetSet]),
  )

  const openExerciseSet = useCallback(() => {
    router.push({
      pathname: `/${isTemplate ? 'template' : 'session'}/[sessionID]/exercise/[exerciseID]/set/[setID]`,
      params: { sessionID, exerciseID, setID: targetSet.id },
    })
  }, [targetSet.id, exerciseID, isTemplate, sessionID])

  const openTimer = useCallback(() => {
    router.push({
      pathname: `/session/[sessionID]/exercise/[exerciseID]/set/timer`,
      params: { sessionID, exerciseID, setID: targetSet.id },
    })
  }, [targetSet.id, exerciseID, sessionID])

  const isTimerRunning = useMemo(() => intervalId.current && !getExerciseInterval(targetExercise)[1], [targetExercise])

  const feel = targetSet.feels

  return (
    <Pressable
      className={listItemClasses.plaque}
      style={{ borderColor: targetSet.end ? colors.set.complete : colors.set.active }}
      onPress={targetSet.end || isTemplate ? openExerciseSet : openTimer}
    >
      <Text className="text-content-primary w-[15%]">{targetSet.weight}</Text>
      <Text className="text-content-primary w-[15%]">{targetSet.reps}</Text>
      <Text className="text-content-primary w-[20%]">{targetSet?.end ? `${duration}s` : '--'}</Text>

      <Text className="w-[30%]" style={{ color: feel === undefined ? colors.content.primary : colors.effort[FeelColorRoles[feel]] }}>
        {feel === undefined ? '' : t(FeelsReadable.get(feel) ?? '')}
      </Text>

      <Text className={`w-[20%] ${isTimerRunning ? 'text-timer-rest' : 'text-content-primary'}`}>{rest}</Text>
    </Pressable>
  )
}
