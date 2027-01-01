import type { StaticScreenProps } from '@react-navigation/native'
import { useTranslation } from 'react-i18next'
import { View, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ChangeButton } from './change-button'
import { progress } from './follow'
import { Rest } from './rest'
import { useSessionNavigation } from '../use-workout-navigation'

import { TimerAttempt } from '@/app/sessions/set-timer/timer-attempt'
import { ActionButton } from '@/shared/components/action-button'
import { changeMembership, type TRef, keyOf } from '@/shared/sequences'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { useSessionsStore } from '@/store/sessions-store'

type TParams = { sessionID: string; sequenceID: string }

export const RunSequenceScreen = ({ route }: StaticScreenProps<TParams>) => {
  const { sessionID, sequenceID } = route.params
  const { t } = useTranslation()
  const navigation = useSessionNavigation()
  const workout = useSessionsStore((s) => s.sessions.find((w) => w.id === sessionID))
  const seq = workout?.sequences?.find((s) => s.id === sequenceID)
  const data = useExerciseDataStore((s) => s.exerciseData)
  if (!workout || !seq)
    return (
      <SafeAreaView>
        <ActionButton icon="back" title={t('action.back')} onPress={navigation.goBack} />
      </SafeAreaView>
    )

  const { rows, next, pending } = progress(workout, seq, data)

  const edit = ({ exerciseID, setID }: TRef) => navigation.replace('EditSet', { sessionID, exerciseID, setID, guided: true })

  const end = (dissolve: string[]) => {
    const { sequences } = changeMembership(workout, { end: sequenceID }, dissolve)
    if (useSessionsStore.getState().editSession(sessionID, { sequences }) !== 'success') return
    if (pending.length) edit(pending[0])
    else navigation.goBack()
  }

  const controls = (
    <View className="mt-3 gap-2 w-full">
      {!!pending.length && (
        <ActionButton rounded icon="edit" title={t('sequence.pending') + ' · ' + pending.length} onPress={() => edit(pending[0])} tone="secondary" />
      )}
      {next && <ChangeButton workout={workout} title={t('sequence.end')} remove={{ end: seq.id }} onConfirm={end} />}
    </View>
  )
  if (!next)
    return (
      <SafeAreaView className="flex-1 justify-center px-5 gap-4 bg-surface-app">
        <Text className="text-xl text-content-primary">
          {seq.title} · {t('sequence.finish')}
        </Text>
        {controls}
        <ActionButton icon="back" title={t('action.back')} rounded onPress={navigation.goBack} />
      </SafeAreaView>
    )

  const stop = () => {
    if (next.entry) edit(pending[0] ?? next)
  }

  const info = (
    <View className="items-center gap-1 pb-1">
      <Text className="text-lg text-content-primary font-bold">
        {seq.title} · {next.index + 1}/{rows.length}
      </Text>
      {next.round && (
        <Text className="text-base text-content-primary">
          {t('sequence.round')} {next.round}
        </Text>
      )}
      {!next.set.start && <Rest sessionID={sessionID} />}
    </View>
  )

  return (
    <TimerAttempt
      key={keyOf(next)}
      sessionID={sessionID}
      exerciseID={next.exerciseID}
      setID={next.setID}
      onStop={stop}
      before={info}
      below={controls}
    />
  )
}
