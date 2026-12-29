import { useTranslation } from 'react-i18next'

import { useWorkoutNavigation } from '../use-workout-navigation'
import { TemplateRow } from './template-row'

import { ActionButton } from '@/components/action-button'
import { findTemplates } from '@/features/library/catalog'
import { LibraryList } from '@/features/library/library-list'
import { EXERCISE_DATA, TEMPLATES } from '@/store/keys'
import { useExerciseDataStore } from '@/store/persistent-store/exercise-data-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

export const TemplateList = () => {
  const navigation = useWorkoutNavigation()
  const { t } = useTranslation()
  const templates = useTemplatesStore((state) => state[TEMPLATES])
  const data = useExerciseDataStore((state) => state[EXERCISE_DATA])
  return (
    <>
      <LibraryList
        section="templates"
        select={(options) => findTemplates(templates, data, options)}
        keyExtractor={(item) => item.template.id}
        renderItem={({ item }) => <TemplateRow {...item} />}
      />
      <ActionButton icon="add" title={t('action.addTemplate')} onPress={() => navigation.push('EditWorkout', {})} />
    </>
  )
}
