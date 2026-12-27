import Ionicons from '@expo/vector-icons/Ionicons'
import { uuid } from 'expo-modules-core'
import { useFocusEffect, useRouter, useNavigation, Stack } from 'expo-router'
import { HeaderBackButton } from 'expo-router/react-navigation'
import { useCallback, useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, Alert, AppState, Pressable, ScrollView, useWindowDimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { EXERCISE_DETAIL_ROUTE } from '../workout-routes'
import { timerState, formatElapsed } from './timer-state'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { getIntervalSeconds } from '@/global/helpers'
import { useOwnerBack } from '@/global/hooks/use-owner-back'
import type { ISessionProps } from '@/global/types'
import { SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export type TTimerParams = {
  sessionID: string
  exerciseID: string
  setID?: string
}

const elapsed = (start?: Date) => (start ? Math.max(0, getIntervalSeconds(new Date(), start)) : 0)

export const TimerAttempt = ({ sessionID, exerciseID, setID }: TTimerParams) => {
  const { t } = useTranslation()
  const { colors } = useAppAppearance()
  const router = useRouter()
  const navigation = useNavigation()
  const closeToExercise = useCallback(
    () => router.dismissTo({ pathname: '/session/[sessionID]/exercise/[exerciseID]', params: { sessionID, exerciseID } }),
    [router, sessionID, exerciseID],
  )
  useOwnerBack(closeToExercise, { name: EXERCISE_DETAIL_ROUTE, params: { sessionID, exerciseID } })

  const [id, setIDAfterStart] = useState(setID)
  const findExercise = (sessions: ISessionProps[]) =>
    sessions.find((session) => session.id === sessionID)?.exercises?.find((exercise) => exercise.id === exerciseID)
  const exercise = useSessionsStore((state) => findExercise(state[SESSIONS]))
  const target = timerState(exercise, id)
  const start = target?.start
  const [seconds, setSeconds] = useState(() => elapsed(start))
  const pending = useRef(false)
  const startedID = useRef(id)

  useFocusEffect(
    useCallback(() => {
      if (!start) return
      const refresh = () => setSeconds(elapsed(start))
      let interval: ReturnType<typeof setInterval> | undefined
      const update = () => {
        clearInterval(interval)
        if (AppState.currentState === 'active') {
          refresh()
          interval = setInterval(refresh, 1000)
        }
      }
      const listener = AppState.addEventListener('change', update)
      update()
      return () => {
        listener.remove()
        clearInterval(interval)
      }
    }, [start]),
  )

  const currentTarget = () => timerState(findExercise(useSessionsStore.getState()[SESSIONS]), id)
  const begin = () => {
    const current = currentTarget()
    if (!navigation.isFocused() || startedID.current !== id || !current || current.start) return
    const { addSet, editSet } = useSessionsStore.getState()
    const nextID = id ?? uuid.v4()
    const now = new Date()
    const outcome = id
      ? editSet(sessionID, exerciseID, id, { start: now, planned: undefined })
      : addSet(sessionID, exerciseID, { id: nextID, start: now })
    if (outcome === 'success') {
      startedID.current = nextID
      setIDAfterStart(nextID)
    }
  }

  const cancel = () => {
    pending.current = false
  }
  const finish = () => {
    if (!pending.current) return
    cancel()
    if (!navigation.isFocused() || !id || !start || Number(currentTarget()?.start) !== Number(start)) return
    if (useSessionsStore.getState().editSet(sessionID, exerciseID, id, { end: new Date() }) !== 'success') return
    router.replace({
      pathname: '/session/[sessionID]/exercise/[exerciseID]/set/[setID]',
      params: { sessionID, exerciseID, setID: id },
    })
  }
  const stop = () => {
    if (pending.current || !navigation.isFocused() || !start || Number(currentTarget()?.start) !== Number(start)) return
    pending.current = true
    Alert.alert(
      t('alert.finishingSet.title'),
      t('areYouSure'),
      [
        { text: t('action.cancel'), style: 'cancel', onPress: cancel },
        { text: t('action.confirm'), onPress: finish },
      ],
      { cancelable: true, onDismiss: cancel },
    )
  }

  const { width, height } = useWindowDimensions()
  const clock = formatElapsed(seconds)
  const action = start ? t('action.stop') : t('action.start')
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView className="flex-1 bg-surface-app">
        <View className="flex-row items-center pr-4 py-2">
          <HeaderBackButton
            tintColor={colors.content.primary}
            accessibilityLabel={t('action.back')}
            displayMode="minimal"
            onPress={closeToExercise}
          />
          <Text numberOfLines={1} className="flex-1 text-xl font-bold text-content-primary">
            {exercise?.title}
          </Text>
          {target && <Text className="ml-2 text-lg font-semibold text-content-primary">{t('setTimer.identity', { number: target.number })}</Text>}
        </View>
        <ScrollView contentContainerClassName="grow items-center justify-center px-4 py-3">
          {target ? (
            <View className="w-full max-w-[560px] items-center">
              <Text className="text-xl font-semibold text-content-primary">{t('setTimer.elapsed')}</Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ fontSize: Math.min(180, height * 0.3, width * 0.32) }}
                className="w-full text-center font-bold tabular-nums text-timer-elapsed"
              >
                {clock}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={action}
                onPress={start ? stop : begin}
                className={`mt-6 min-h-[94px] w-full flex-row gap-3 items-center justify-center rounded-2xl p-4 active:opacity-75 ${start ? 'bg-action-destructive' : 'bg-action-positive'}`}
              >
                <Ionicons name={start ? 'stop' : 'play'} size={32} accessible={false} className="!text-action-inverse" />
                <Text className="shrink text-center text-3xl font-bold text-action-inverse">{action}</Text>
              </Pressable>
            </View>
          ) : (
            <Text className="text-xl text-content-primary">{t('setTimer.unavailable')}</Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  )
}
