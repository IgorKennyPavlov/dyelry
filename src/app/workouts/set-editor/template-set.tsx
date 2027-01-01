import { useNavigation } from '@react-navigation/native'
import { useStore } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { TSetParams } from './set-params'
import { parseTarget, targetDraft } from './target-draft'
import { TargetFields } from './target-fields'
import { ChangeButton } from '../sequences/change-button'

import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/shared/components/action-button'
import { EditorScrollView } from '@/shared/components/forms/editor-scroll-view'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { configuration } from '@/shared/movements'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { useTemplatesStore } from '@/store/templates-store'

export const TemplateSet = ({ sessionID, exerciseID, setID }: TSetParams) => {
  const { t } = useTranslation()
  const { templates, editSet, deleteSet } = useTemplatesStore()
  const workout = templates.find((s) => s.id === sessionID)
  const ex = workout?.exercises?.find((e) => e.id === exerciseID)
  const set = ex?.sets?.find((s) => s.id === setID)
  const data = useExerciseDataStore((state) => state.exerciseData)
  const def = ex && configuration(data, ex.title)
  const timed = def?.trackingMode === 'Time',
    body = !!def?.bodyWeightRate

  const { form, closeAfterWrite } = useEditorDraft(targetDraft(set?.prescription, set?.side), () => [ex?.title ?? ''])
  const draft = useStore(form.store, (s) => s.values)
  const navigation = useNavigation()
  useScreenTitle(t('plan.title'))

  const save = () => {
    const result = parseTarget(draft, timed, body)
    if (!result.success) return alert(t('plan.invalid'))

    const prescription = Object.keys(result.data).length ? result.data : undefined
    if (editSet(sessionID, exerciseID, setID, { prescription, side: prescription?.side }) === 'success') closeAfterWrite(navigation.goBack)
  }

  const remove = (dissolve: string[]) => {
    if (deleteSet(sessionID, exerciseID, setID, dissolve) === 'success') closeAfterWrite(navigation.goBack)
  }

  return (
    <>
      <EditorScrollView>
        <Text className="text-xl font-bold text-content-primary my-3">{ex?.title}</Text>
        <TargetFields
          form={form}
          draft={draft}
          change={(k, v) => form.setFieldValue<keyof typeof draft>(k, v)}
          timed={timed}
          body={body}
          unilateral={!!def?.unilateral}
        />
      </EditorScrollView>
      <View className="flex-row">
        <ActionButton fillRow title={t('action.saveSet')} onPress={save} icon="confirm" />
        <ChangeButton workout={workout} remove={{ exerciseID, setID }} fillRow title={t('action.deleteSet')} onConfirm={remove} />
      </View>
    </>
  )
}
