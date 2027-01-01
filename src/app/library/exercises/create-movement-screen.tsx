import { useNavigation, type StaticParamList } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useStore } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'
import { Alert, ScrollView, Text, View } from 'react-native'

import type { ExercisesStack } from './exercises-stack'

import { useMovementNames } from '@/app/use-movement-names'
import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/shared/components/action-button'
import { Input } from '@/shared/components/forms/input'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { movementNameSchema } from '@/shared/movements'
import { useExerciseDataStore } from '@/store/exercise-data-store'

export const CreateMovementScreen = () => {
  const { t } = useTranslation()
  const navigation = useNavigation<NativeStackNavigationProp<StaticParamList<typeof ExercisesStack>>>()
  useScreenTitle(t('movement.create'))
  const names = useMovementNames()
  const { form, closeAfterWrite } = useEditorDraft({ title: '' }, (v) => [v.title.trim()])
  const existing = useStore(form.store, (s) => names.includes(s.values.title.trim()))
  const save = (configure: boolean) => {
    const result = movementNameSchema.safeParse(form.state.values.title)
    if (!result.success) return Alert.alert(t('alert.fillRequired'))
    const name = result.data
    const { exerciseData, addExerciseData } = useExerciseDataStore.getState()
    if (configure || names.includes(name) || Object.hasOwn(exerciseData, name)) {
      closeAfterWrite(() => navigation.replace('ExerciseData', { exerciseTitle: name }))
    } else if (addExerciseData(name, { nameOnly: true }) === 'success') closeAfterWrite(navigation.goBack)
  }
  return (
    <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerClassName="p-4">
      <Input form={form} name="title" label={t('movement.name')} required />
      <Text className="text-base text-content-primary mt-3">{t(existing ? 'movement.existing' : 'movement.optional')}</Text>
      <View className="gap-3 mt-6">
        {!existing && <ActionButton rounded icon="checkmark" title={t('movement.nameOnly')} onPress={() => save(false)} />}
        <ActionButton
          rounded
          tone={existing ? 'primary' : 'secondary'}
          icon={existing ? 'open-outline' : 'settings-outline'}
          title={t(existing ? 'movement.open' : 'movement.configure')}
          onPress={() => save(true)}
        />
      </View>
    </ScrollView>
  )
}
