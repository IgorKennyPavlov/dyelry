import { useTranslation } from 'react-i18next'

import { ExerciseDataListItem } from './exercise-data-list-item'
import { findExercises } from '../catalog'
import { LibraryList } from '../library-list'

import { MusclesReadable } from '@/shared/constants'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA, SESSIONS, TEMPLATES } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

export const ExerciseData = () => {
  const { t } = useTranslation()
  const sessions = useSessionsStore((state) => state[SESSIONS])
  const templates = useTemplatesStore((state) => state[TEMPLATES])
  const data = useExerciseDataStore((state) => state[EXERCISE_DATA])
  return (
    <LibraryList
      section="exercises"
      select={(options) => findExercises(sessions, templates, data, (key) => t(MusclesReadable.get(key)!), options)}
      keyExtractor={(item) => item.title}
      renderItem={({ item }) => <ExerciseDataListItem {...item} />}
    />
  )
}
