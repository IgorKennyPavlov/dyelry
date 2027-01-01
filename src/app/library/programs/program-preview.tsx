import { type StaticScreenProps } from '@react-navigation/native'
import { uuid } from 'expo-modules-core'
import { useTranslation } from 'react-i18next'
import { Text, ScrollView, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { StepPlan } from './step-plan'
import { useProgram, type TStepParams } from './use-program'

import { useRootNavigation } from '@/app/use-root-navigation'
import { copyTemplateToSession } from '@/app/workouts/copy-template-to-session'
import { attempt } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { incompatibleTitles } from '@/shared/programs/requirements'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { takeStep } from '@/store/program-actions'
import { useProgramsStore } from '@/store/programs-store'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

export const ProgramPreview = ({ route }: StaticScreenProps<TStepParams>) => {
  const { t } = useTranslation()
  const root = useRootNavigation()
  const p = useProgram(route.params)
  const id = useUsersStore(getActiveProfileId)
  const settings = useExerciseDataStore((s) => s.exerciseData)
  if (!p || !id) return null
  const index = p.steps.findIndex((s) => s.id === route.params.stepID)
  const step = p.steps[index]
  if (!step) return null
  const missing = incompatibleTitles(p, settings, [step])
  const take = () => {
    const result = attempt(() => takeStep(id, p, index, (s) => copyTemplateToSession(s, uuid.v4)))
    if (!result.ok) return Alert.alert(t('alert.workoutSaveFailed'))
    root.navigate(
      'Training',
      { screen: 'Sessions', params: { screen: 'Workout', params: { sessionID: result.value }, initial: false } },
      { pop: true },
    )
  }
  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScrollView contentContainerClassName="p-4 gap-4">
        <Text className="text-base text-content-primary">
          {[p.title, index === p.next && t('program.next'), step.taken && t('program.taken')].filter(Boolean).join(' · ')}
        </Text>
        <Text className="text-2xl font-bold text-content-primary">
          {index + 1}. {step.title}
        </Text>
        {!!missing.length && <Text className="text-base text-content-primary">{t('backup.programWarning')}</Text>}
        {missing.map((name) => (
          <ActionButton
            key={name}
            title={name}
            icon="edit"
            rounded
            tone="secondary"
            onPress={() => root.navigate('ProgramMovement', { exerciseTitle: name })}
          />
        ))}
        <StepPlan step={step} />
        <ActionButton
          rounded
          tone="secondary"
          icon="list-outline"
          title={t('program.all')}
          onPress={() => {
            const state = root.getState()
            if (state.routes[state.index - 1]?.name === 'ProgramSteps') root.goBack()
            else root.navigate('ProgramSteps', { programID: p.id })
          }}
        />
        <ActionButton
          rounded
          tone="secondary"
          disabled={p.next === index}
          icon="play-skip-forward-outline"
          title={t('program.suggest')}
          onPress={() => useProgramsStore.getState().update(p, { ...p, next: index })}
        />
        <ActionButton rounded tone="secondary" icon="edit" title={t('program.editStep')} onPress={() => root.navigate('EditStep', route.params)} />
      </ScrollView>
      <ActionButton icon="add" title={t('program.create')} disabled={!!missing.length} onPress={take} />
    </SafeAreaView>
  )
}
