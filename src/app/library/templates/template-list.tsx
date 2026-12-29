import { useTranslation } from 'react-i18next'

import { TemplateRow } from './template-row'
import { findTemplates } from '../catalog'
import { LibraryList } from '../library-list'

import { useWorkoutNavigation } from '@/app/workouts/use-workout-navigation'
import { ActionButton } from '@/shared/components/action-button'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA, TEMPLATES } from '@/store/keys'
import { useTemplatesStore } from '@/store/templates-store'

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
