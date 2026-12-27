import { uuid } from 'expo-modules-core'
import { useFocusEffect, useLocalSearchParams, router, Stack } from 'expo-router'
import { useCallback, useState, useRef, type RefObject, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { EXERCISE_DETAIL_ROUTE } from '../workout-routes'

import { ActionButton } from '@/components/action-button'
import { getIntervalSeconds } from '@/global/helpers'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import { SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

type TTimerParams = {
  sessionID: string
  exerciseID: string
  setID?: string
}

export const Timer = () => {
  const { t } = useTranslation()

  const params = useLocalSearchParams<TTimerParams>()
  const { sessionID, exerciseID, setID } = params
  const closeToExercise = useCallback(
    () => router.dismissTo({ pathname: '/session/[sessionID]/exercise/[exerciseID]', params: { sessionID, exerciseID } }),
    [sessionID, exerciseID],
  )
  const headerLeft = useOwnerBack(closeToExercise, { name: EXERCISE_DETAIL_ROUTE, params: { sessionID, exerciseID } })

  const [targetSetID, setTargetSetID] = useState<string | null>(setID || null)

  const { [SESSIONS]: sessions, addSet, editSet } = useSessionsStore()

  const targetSession = useMemo(() => sessions.find((s) => s.id === sessionID), [sessions, sessionID])

  const targetExercise = useMemo(() => targetSession?.exercises?.find((e) => e.id === exerciseID), [targetSession, exerciseID])

  const targetSet = useMemo(() => targetExercise?.sets?.find((s) => s.id === targetSetID), [targetExercise, targetSetID])

  const [start, setStart] = useState<Date | null>(targetSet?.start || null)
  const [timer, setTimer] = useState(0)
  const intervalId: RefObject<number | null> = useRef(null)

  useFocusEffect(
    useCallback(() => {
      if (!start) return

      intervalId.current = window.setInterval(() => {
        setTimer(getIntervalSeconds(new Date(), start))
      }, 1000)

      return () => clearInterval(intervalId.current as number)
    }, [start]),
  )

  const startExerciseSet = useCallback(() => {
    const start = new Date()
    const id = targetSetID ?? uuid.v4()
    const result = targetSetID ? editSet(sessionID, exerciseID, id, { start, planned: undefined }) : addSet(sessionID, exerciseID, { id, start })
    if (result !== 'success') return

    setStart(start)
    setTargetSetID(id)
  }, [addSet, editSet, exerciseID, sessionID, targetSetID])

  const endExerciseSet = useCallback(() => {
    if (!targetSetID) return

    const end = new Date()
    if (editSet(sessionID, exerciseID, targetSetID, { end }) !== 'success') return
    router.replace({
      pathname: '/session/[sessionID]/exercise/[exerciseID]/set/[setID]',
      params: { sessionID, exerciseID, setID: targetSetID },
    })
  }, [editSet, sessionID, exerciseID, targetSetID])

  const finishExerciseSet = useCallback(() => {
    Alert.alert(
      t('alert.finishingSet.title'),
      t('areYouSure'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.confirm'),
          style: 'default',
          onPress: endExerciseSet,
        },
      ],
      { cancelable: true },
    )
  }, [endExerciseSet, t])

  const title = useMemo(() => `${t('header.activityTimer')} (${targetExercise?.title})`, [targetExercise?.title, t])

  return (
    <>
      <Stack.Screen options={{ title, headerLeft }} />

      <View className="flex-1">
        <Text className="tabular-nums text-[44px] text-timer-elapsed">{String(timer)}</Text>
      </View>

      <SafeAreaView edges={['bottom']}>
        <ActionButton
          title={start ? t('action.stop') : t('action.start')}
          tone={start ? 'stop' : 'positive'}
          onPress={start ? finishExerciseSet : startExerciseSet}
        />
      </SafeAreaView>
    </>
  )
}
