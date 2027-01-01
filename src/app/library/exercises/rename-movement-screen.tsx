import { useNavigation, type StaticScreenProps, type StaticParamList } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useStore } from '@tanstack/react-form'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { ExercisesStack } from './exercises-stack'

import { ChangeReview } from '@/app/exercise-data-editor/change-review'
import { DefinitionSummary } from '@/app/exercise-data-editor/definition-summary'
import { useMovementNames } from '@/app/use-movement-names'
import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/shared/components/action-button'
import { EditorScrollView } from '@/shared/components/forms/editor-scroll-view'
import { Input } from '@/shared/components/forms/input'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { compareSettings, configuration, movementNameSchema, renameResult } from '@/shared/movements'
import { previewMovement, type TMovementReview } from '@/store/convert-loads'
import { useExerciseDataStore } from '@/store/exercise-data-store'

type TRenameParams = { source: string }
export const RenameMovementScreen = ({ route }: StaticScreenProps<TRenameParams>) => {
  const { source } = route.params
  const { t } = useTranslation()
  const nav = useNavigation<NativeStackNavigationProp<StaticParamList<typeof ExercisesStack>>>()
  useScreenTitle(t('rename.title'))
  const data = useExerciseDataStore((s) => s.exerciseData)
  const names = useMovementNames()
  const { form, owner, closeAfterWrite } = useEditorDraft({ name: '' }, (v) => [source, v.name.trim()])
  const entered = useStore(form.store, (s) => s.values.name.trim())
  const merge = source !== entered && names.includes(entered)
  const first = configuration(data, source),
    second = configuration(data, entered)
  const conflict = merge && !!first && !!second && !compareSettings(first, second)
  const [preview, setPreview] = useState<TMovementReview>()
  const review = (preferred?: string) => {
    const parsed = movementNameSchema.safeParse(form.state.values.name)
    if (!parsed.success || parsed.data === source) return
    const destination = parsed.data
    if (merge && preferred) {
      closeAfterWrite(() => nav.replace('ExerciseData', { exerciseTitle: source, destination, preferred }))
      return
    }
    setPreview(previewMovement({ source, destination, result: renameResult(data, source, destination), merge }, owner))
  }
  return (
    <>
      <EditorScrollView>
        <Text className="text-xl font-bold text-content-primary">{source}</Text>
        <Text className="mt-2 text-base text-content-primary">{t('rename.scope')}</Text>
        <Input
          form={form}
          className="mt-4"
          name="name"
          required
          label={t('rename.to')}
          autocomplete={merge ? [] : names.filter((n) => n !== source)}
        />
        <View className="gap-3 mt-5">
          {merge && (
            <>
              <Text accessibilityRole="header" className="text-lg font-bold text-content-primary">
                {t('rename.collision')}
              </Text>
              <Text className="text-base text-content-primary">{t(conflict ? 'rename.choose' : 'rename.combine')}</Text>
              {[source, entered].map((title) => (
                <View className="gap-2" key={title}>
                  <DefinitionSummary title={title} settings={configuration(data, title)} />
                  {conflict && (
                    <ActionButton rounded tone="secondary" icon="checkmark" title={t('rename.use', { title })} onPress={() => review(title)} />
                  )}
                </View>
              ))}
            </>
          )}
          {!conflict && (
            <ActionButton
              disabled={!entered || entered === source}
              rounded
              icon={merge ? 'git-merge-outline' : 'eye-outline'}
              title={t(merge ? 'rename.review' : 'rename.preview')}
              onPress={() => review()}
            />
          )}
        </View>
      </EditorScrollView>
      {preview && <ChangeReview review={preview} cancel={() => setPreview(undefined)} finish={() => closeAfterWrite(nav.goBack)} />}
    </>
  )
}
