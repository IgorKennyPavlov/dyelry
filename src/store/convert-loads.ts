import { useExerciseDataStore } from './exercise-data-store'
import { blockedDraft, renamed } from './movement-drafts'
import { useProgramsStore } from './programs-store'
import { useSessionsStore } from './sessions-store'
import { replaceStoreFiles } from './store-files'
import { useTemplatesStore } from './templates-store'
import { getActiveProfileId, useUsersStore } from './users-store'

import { movementImpact, type IMovementChange } from '@/shared/movement-impact'
import { renamePrograms } from '@/shared/programs/requirements'

export const previewMovement = (change: IMovementChange, owner?: symbol) => {
  const profile = getActiveProfileId(useUsersStore.getState())
  const s = useSessionsStore.getState()
  const t = useTemplatesStore.getState()
  const d = useExerciseDataStore.getState()
  const impact = movementImpact({ sessions: s.sessions, templates: t.templates, exerciseData: d.exerciseData }, change)
  const p = useProgramsStore.getState()
  const update = renamePrograms(p.programs, change.source, change.destination)
  impact.occurrences += update.occurrences
  const names = [change.source, change.destination ?? change.source]

  const blocked = () => {
    if (
      !profile ||
      profile !== getActiveProfileId(useUsersStore.getState()) ||
      p !== useProgramsStore.getState() ||
      s !== useSessionsStore.getState() ||
      t !== useTemplatesStore.getState() ||
      d !== useExerciseDataStore.getState()
    )
      return 'changed'

    if (impact.running) return 'running'
    if (blockedDraft(names, owner)) return 'dirty'
    if (impact.unavailable) return 'unavailable'
  }

  const confirm = () => {
    if (blocked()) return false

    const files = [
      ...(update.programs !== p.programs ? [useProgramsStore.prepareReplacement(p, update.programs)] : []),
      ...(impact.sessions !== s.sessions ? [useSessionsStore.prepareReplacement(s, impact.sessions)] : []),
      ...(impact.templates !== t.templates ? [useTemplatesStore.prepareReplacement(t, impact.templates)] : []),
      useExerciseDataStore.prepareReplacement(d, impact.exerciseData),
    ]

    replaceStoreFiles(files)
    files.forEach((file) => file.publish())
    if (change.destination) renamed(change.source, change.destination)
    return true
  }

  return { impact, blocked, confirm, steps: update.steps }
}

export type TMovementReview = ReturnType<typeof previewMovement>
