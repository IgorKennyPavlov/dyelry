import type { StaticScreenProps } from '@react-navigation/native'
import { useTranslation } from 'react-i18next'
import { ScrollView, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useProgram, type TProgramParams } from './use-program'

import { useRootNavigation } from '@/app/use-root-navigation'
import { ActionButton } from '@/shared/components/action-button'
import { Input } from '@/shared/components/forms/input'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { programDetails } from '@/shared/programs/program'
import { useProgramsStore } from '@/store/programs-store'

export const ProgramEditorScreen = ({ route }: StaticScreenProps<TProgramParams>) => {
  const { t } = useTranslation()
  const p = useProgram(route.params)
  const root = useRootNavigation()

  const { form, closeAfterWrite } = useEditorDraft({
    title: p?.title ?? '',
    author: p?.author ?? '',
    description: p?.description ?? '',
    comment: p?.comment ?? '',
    revision: p?.revision ?? '',
    license: p?.license ?? '',
    source: p?.source ?? '',
  })
  if (!p) return null

  const save = () => {
    const draft = form.state.values
    const fields = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v || undefined]))
    const parsed = programDetails.safeParse({ ...fields, title: draft.title.trim() })
    const store = useProgramsStore.getState()
    if (!parsed.success || store.programs.some((o) => o !== p && o.title === parsed.data.title)) return Alert.alert(t('program.invalid'))
    if (store.editDetails(p, parsed.data) === 'success') closeAfterWrite(root.goBack)
  }

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScrollView contentContainerClassName="p-4 gap-4" keyboardShouldPersistTaps="handled">
        {Object.keys(form.state.values).map((key) => (
          <Input
            key={key}
            name={key}
            label={t('program.fields.' + key)}
            form={form}
            multiline={key === 'description' || key === 'comment'}
            required={key === 'title'}
          />
        ))}
      </ScrollView>
      <ActionButton icon="confirm" title={t('action.save')} onPress={save} />
    </SafeAreaView>
  )
}
