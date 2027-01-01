import { useNavigation, type StaticParamList } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useTranslation } from 'react-i18next'

import { ExerciseDataListItem } from './exercise-data-list-item'
import type { ExercisesStack } from './exercises-stack'
import { findExercises } from '../catalog'
import { LibraryList } from '../library-list'

import { ActionButton } from '@/shared/components/action-button'
import { MusclesReadable } from '@/shared/constants'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { EXERCISE_DATA, SESSIONS, TEMPLATES } from '@/store/keys'
import { useProgramsStore } from '@/store/programs-store'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

export const ExerciseData = () => {
  const { t } = useTranslation()
  const sessions = useSessionsStore((state) => state[SESSIONS])
  const programs = useProgramsStore((s) => s.programs)
  const templates = useTemplatesStore((state) => state[TEMPLATES])
  const data = useExerciseDataStore((state) => state[EXERCISE_DATA])
  const navigation = useNavigation<NativeStackNavigationProp<StaticParamList<typeof ExercisesStack>>>()
  return (
    <>
      <LibraryList
        section="exercises"
        select={(options) =>
          findExercises(sessions, [...templates, ...programs.flatMap((p) => p.steps)], data, (key) => t(MusclesReadable.get(key)!), options)
        }
        keyExtractor={(item) => item.title}
        renderItem={({ item }) => <ExerciseDataListItem {...item} />}
      />
      <ActionButton title={t('movement.create')} icon="add" onPress={() => navigation.push('CreateMovement')} />
    </>
  )
}
