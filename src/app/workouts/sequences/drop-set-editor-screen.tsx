import type { StaticScreenProps } from '@react-navigation/native'
import { useStore } from '@tanstack/react-form'
import { uuid } from 'expo-modules-core'
import { useTranslation } from 'react-i18next'
import { Text, ScrollView } from 'react-native'

import { addDrop } from './drop'
import { Stages } from './stages'
import { useWorkoutNavigation } from '../use-workout-navigation'

import { useScreenTitle } from '@/app/use-screen-title'
import { attempt } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { Input } from '@/shared/components/forms/input'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { configuration } from '@/shared/movements'
import type { TPrescription } from '@/shared/prescription'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { useTemplatesStore } from '@/store/templates-store'

type TParams = { sessionID: string; exerciseID: string }

export const DropSetEditorScreen = ({ route }: StaticScreenProps<TParams>) => {
  const { sessionID, exerciseID } = route.params
  const { t } = useTranslation()
  useScreenTitle(t('drop.add'))
  const navigation = useWorkoutNavigation()
  const { templates, editSession } = useTemplatesStore()
  const workout = templates.find((w) => w.id === sessionID)
  const title = workout?.exercises?.find((ex) => ex.id === exerciseID)?.title ?? ''
  const settings = useExerciseDataStore((s) => configuration(s.exerciseData, title))

  const { form, closeAfterWrite } = useEditorDraft({ name: t('drop.title') + ' · ' + title, stages: [{}, {}, {}] as TPrescription[] }, () => [title])
  const { name, stages } = useStore(form.store, (s) => s.values)

  const save = () => {
    if (!workout) return

    const next = attempt(() => addDrop(workout, exerciseID, name, stages, uuid.v4))
    if (!next.ok) return alert(t('sequence.invalid'))
    if (editSession(sessionID, next.value) === 'success') closeAfterWrite(navigation.goBack)
  }

  return (
    <>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="p-4 gap-4">
        <Input form={form} name="name" label={t('sequence.group')} />
        <Text className="text-base text-content-primary">{t('drop.help')}</Text>
        <Stages stages={stages} settings={settings} update={(list) => form.setFieldValue('stages', list)} />
      </ScrollView>
      <ActionButton icon="confirm" title={t('action.save')} onPress={save} />
    </>
  )
}
