import Ionicons from '@expo/vector-icons/Ionicons'
import { HeaderBackButton } from '@react-navigation/elements'
import { useFocusEffect } from '@react-navigation/native'
import { uuid } from 'expo-modules-core'
import type { ReactNode } from 'react'
import { useCallback, useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, Alert, AppState, Pressable, ScrollView, useWindowDimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { timerState, formatElapsed } from './timer-state'

import { PrescriptionText } from '@/app/workouts/prescription-text'
import { useSessionNavigation } from '@/app/workouts/use-workout-navigation'
import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { getIntervalSeconds } from '@/shared/helpers'
import type { ISessionProps } from '@/shared/types'
import { useAppSettings } from '@/store/app-settings'
import { SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'

export type TTimerParams = {
  sessionID: string
  exerciseID: string
  setID?: string
}

const elapsed = (start?: Date) => (start ? Math.max(0, getIntervalSeconds(new Date(), start)) : 0)

interface IAttempt extends TTimerParams {
  onStop?: () => void
  before?: ReactNode
  below?: ReactNode
}
export const TimerAttempt = ({ sessionID, exerciseID, setID, onStop, before, below }: IAttempt) => {
  const { t } = useTranslation()
  const { colors } = useAppAppearance()
  const navigation = useSessionNavigation()
  const closeToExercise = navigation.goBack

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
    if (onStop) return onStop()
    navigation.replace('EditSet', { sessionID, exerciseID, setID: id })
  }
  const stop = () => {
    if (pending.current || !navigation.isFocused() || !start || Number(currentTarget()?.start) !== Number(start)) return
    pending.current = true
    if (useAppSettings.getState().settings.confirmStop === false) return finish()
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
  const compact = height < 720 || width < 350
  const prescription = exercise?.sets?.find((s) => s.id === id)?.prescription
  const clock = formatElapsed(seconds)
  const action = start ? t('action.stop') : t('action.start')
  return (
    <>
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-surface-app">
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
              {before}
              {(!before || !compact) && <Text className="text-xl font-semibold text-content-primary">{t('setTimer.elapsed')}</Text>}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1.1}
                style={{ fontSize: before && compact ? 58 : Math.min(180, height * 0.3, width * 0.32) }}
                className="w-full text-center font-bold tabular-nums text-timer-elapsed"
              >
                {clock}
              </Text>
              <PrescriptionText value={prescription && { ...prescription, comment: undefined, restAfter: undefined }} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={action}
                onPress={start ? stop : begin}
                className={`mt-3 min-h-[80px] w-full flex-row gap-3 items-center justify-center rounded-2xl p-4 active:opacity-75 ${start ? 'bg-action-destructive' : 'bg-action-positive'}`}
              >
                <Ionicons name={start ? 'stop' : 'play'} size={32} accessible={false} className="!text-action-inverse" />
                <Text className="shrink text-center text-3xl font-bold text-action-inverse">{action}</Text>
              </Pressable>
              {!!prescription?.comment && <Text className="mt-2 text-base text-content-primary">{prescription.comment}</Text>}
              {!start && below}
            </View>
          ) : (
            <Text className="text-xl text-content-primary">{t('setTimer.unavailable')}</Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  )
}
