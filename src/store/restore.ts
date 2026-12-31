import { readSettings, useAppSettings } from './app-settings'
import { collections, inspectEntry, selectedEntries, validateEntry, type TEntries, type TCollection } from './backup'
import { useExerciseDataStore } from './exercise-data-store'
import { getWorkoutStoreKey, PREFERENCES, SETTINGS, EXERCISE_DATA, type TProfileStore } from './keys'
import { useProgramsStore } from './programs-store'
import { useSessionsStore } from './sessions-store'
import { replaceStoreFiles, resolveStoreFile } from './store-files'
import { useTemplatesStore } from './templates-store'
import { useUsersStore } from './users-store'
import { preferencesSchema } from './weekly-targets'
import { decodeWorkout, emptyWorkoutEnvelope } from './workout-json'

export const requireOwner = (id: string) => {
  const { activeId, profiles } = useUsersStore.getState()
  const owner = profiles.find((profile) => profile.id === id)
  if (activeId !== id || !owner) throw Error('Profile changed')
  return owner
}
export const blank = (key: TProfileStore) => (key === PREFERENCES ? { version: 1, weeklyTargets: {} } : emptyWorkoutEnvelope(key))

const readEntry = (key: TCollection, id: string) => {
  if (key === SETTINGS) return validateEntry(key, JSON.stringify(readSettings()))
  const file = resolveStoreFile(getWorkoutStoreKey(key, id))
  return validateEntry(key, file.exists ? file.textSync() : JSON.stringify(blank(key)))
}
export const currentEntries = (id: string): TEntries => {
  requireOwner(id)
  return Object.fromEntries(collections.map((key) => [key, inspectEntry(() => readEntry(key, id))]))
}
const stores = { programs: useProgramsStore, sessions: useSessionsStore, templates: useTemplatesStore, [EXERCISE_DATA]: useExerciseDataStore }

export const restore = (id: string, entries: TEntries, selection: readonly TCollection[]) => {
  requireOwner(id)
  const selected = selectedEntries(entries, selection)
  const changes = selected.map(({ key, entry }) => {
    const value = validateEntry(key, entry.text)
    const prepare = () => {
      if (key === SETTINGS) {
        const settings = value.settings
        if (!settings) throw Error('Missing settings')
        return () => useAppSettings.setState({ settings, failed: false })
      }
      if (key === PREFERENCES) {
        const { weeklyTargets } = preferencesSchema.parse(JSON.parse(value.text))
        return () => useUsersStore.setState({ targets: weeklyTargets })
      }
      return stores[key].prepareImport(id, decodeWorkout(value.text, key, key))
    }
    const publish = prepare()
    return { key: key === SETTINGS ? key : getWorkoutStoreKey(key, id), text: value.text, publish }
  })
  replaceStoreFiles(changes)
  changes.forEach((change) => change.publish())
}

export const clearCollection = (id: string, key: TProfileStore) => {
  const entry = validateEntry(key, JSON.stringify(blank(key)))
  restore(id, { [key]: entry }, [key])
}
