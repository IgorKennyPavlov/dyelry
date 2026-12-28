import { useExerciseDataStore } from './exercise-data-store'
import { useSessionsStore } from './sessions-store'
import { replaceLoadFiles } from './store-files'
import { getActiveUsername, useUsersStore } from './users-store'

import { convertBodyLoads } from '@/global/body-load'
import { loadIssues } from '@/global/load-issues'
import type { IExerciseDataProps } from '@/global/types'

export const previewConversion = (title: string, changes: Partial<IExerciseDataProps>) => {
  const user = getActiveUsername(useUsersStore.getState())
  const source = useSessionsStore.getState()
  const settings = useExerciseDataStore.getState()
  const original = settings.exerciseData[title]
  const rate = original?.bodyWeightRate
  if (typeof rate !== 'number') throw Error('Missing body weight percentage')
  const { converted, count, affected, example } = convertBodyLoads(source.sessions, title, rate)
  const confirm = () => {
    if (
      getActiveUsername(useUsersStore.getState()) !== user ||
      source !== useSessionsStore.getState() ||
      settings !== useExerciseDataStore.getState()
    )
      return false
    const sessions = useSessionsStore.prepareReplacement(source, converted)
    const data = useExerciseDataStore.prepareReplacement(settings, {
      ...settings.exerciseData,
      [title]: { ...original, ...changes, bodyWeightRate: undefined },
    })
    replaceLoadFiles(sessions, data)
    sessions.publish()
    data.publish()
    return true
  }
  const excluded = loadIssues(source.sessions, settings.exerciseData, { title })
  return { count, affected, example, rate, excluded, confirm }
}
