import { useExerciseDataStore } from './exercise-data-store'
import { useSessionsStore } from './sessions-store'
import { replaceStoreFiles } from './store-files'
import { getActiveProfileId, useUsersStore } from './users-store'

import { convertBodyLoads } from '@/shared/body-load'
import { loadIssues } from '@/shared/load-issues'
import { configuration } from '@/shared/movements'
import type { IExerciseDataProps } from '@/shared/types'

export const previewConversion = (title: string, changes: Partial<IExerciseDataProps>) => {
  const user = getActiveProfileId(useUsersStore.getState())
  const source = useSessionsStore.getState()
  const settings = useExerciseDataStore.getState()
  const original = configuration(settings.exerciseData, title)
  const rate = original?.bodyWeightRate
  if (!original || typeof rate !== 'number') throw Error('Missing body weight percentage')
  const { converted, count, affected, example } = convertBodyLoads(source.sessions, title, rate)
  const confirm = () => {
    if (
      getActiveProfileId(useUsersStore.getState()) !== user ||
      source !== useSessionsStore.getState() ||
      settings !== useExerciseDataStore.getState()
    )
      return false
    const sessions = useSessionsStore.prepareReplacement(source, converted)
    const data = useExerciseDataStore.prepareReplacement(settings, {
      ...settings.exerciseData,
      [title]: { ...original, ...changes, bodyWeightRate: undefined },
    })
    replaceStoreFiles([sessions, data])
    sessions.publish()
    data.publish()
    return true
  }
  const excluded = loadIssues(source.sessions, settings.exerciseData, { title })
  return { count, affected, example, rate, excluded, confirm }
}
