import { useMemo } from 'react'

import { movementNames } from '@/shared/movements'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

export const useMovementNames = () => {
  const sessions = useSessionsStore((s) => s.sessions)
  const templates = useTemplatesStore((s) => s.templates)
  const data = useExerciseDataStore((s) => s.exerciseData)
  return useMemo(() => movementNames([...sessions, ...templates], data), [sessions, templates, data])
}
