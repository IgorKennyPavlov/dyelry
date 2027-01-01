import { produce } from 'immer'

import { useExerciseDataStore } from './exercise-data-store'
import { blockedDraft } from './movement-drafts'
import { useProgramsStore } from './programs-store'
import { requireOwner } from './restore'
import { useSessionsStore } from './sessions-store'
import { replaceStoreFiles } from './store-files'
import { useTemplatesStore } from './templates-store'

import { compareImport, resolveImport, type TDecision } from '@/shared/programs/conflicts'
import { programsSchema, type TProgram } from '@/shared/programs/program'
import { incompatibleTitles } from '@/shared/programs/requirements'
import type { ISessionProps } from '@/shared/types'

export const prepareProgram = (id: string, item: TProgram) => {
  requireOwner(id)
  const s = useSessionsStore.getState(),
    t = useTemplatesStore.getState(),
    d = useExerciseDataStore.getState(),
    p = useProgramsStore.getState()

  const comparison = compareImport(item, { sessions: s.sessions, templates: t.templates, exerciseData: d.exerciseData }, p.programs)

  const review = (choices: TDecision[]) => {
    const result = resolveImport(comparison, choices)
    const { program, records, impacts, errors } = result

    const blocked = () => {
      if (
        s !== useSessionsStore.getState() ||
        t !== useTemplatesStore.getState() ||
        d !== useExerciseDataStore.getState() ||
        p !== useProgramsStore.getState()
      )
        return 'changed'

      if (impacts.some((i) => i.running)) return 'running'
      if (impacts.some((i) => i.unavailable)) return 'unavailable'
      if (blockedDraft(impacts.map((i) => i.change.source))) return 'dirty'
    }

    const save = () => {
      requireOwner(id)
      if (blocked() || errors.size || incompatibleTitles(program, records.exerciseData).length) throw Error('Unresolved program')
      const programs = programsSchema.parse([...p.programs, program])

      const files = [
        ...(records.sessions !== s.sessions ? [useSessionsStore.prepareReplacement(s, records.sessions)] : []),
        ...(records.templates !== t.templates ? [useTemplatesStore.prepareReplacement(t, records.templates)] : []),
        ...(records.exerciseData !== d.exerciseData ? [useExerciseDataStore.prepareReplacement(d, records.exerciseData)] : []),
        useProgramsStore.prepareReplacement(p, programs),
      ]

      replaceStoreFiles(files)
      files.forEach((f) => f.publish())
    }

    return { ...result, save, blocked }
  }

  return { comparison, review }
}

export const takeStep = (id: string, program: TProgram, index: number, make: (s: ISessionProps) => ISessionProps) => {
  requireOwner(id)
  const programs = useProgramsStore.getState(),
    sessions = useSessionsStore.getState()
  const programIndex = programs.programs.indexOf(program)
  const step = program.steps[index]
  if (programIndex < 0 || !step || incompatibleTitles(program, useExerciseDataStore.getState().exerciseData, [step]).length)
    throw Error('Step unavailable')
  const workout = make(step)

  const updated = produce(programs.programs, (draft) => {
    const current = draft[programIndex]
    current.steps[index].taken = true
    current.next = index + 1 < current.steps.length ? index + 1 : null
    current.lastUse = Date.now()
  })

  const files = [
    useSessionsStore.prepareReplacement(sessions, [...sessions.sessions, workout]),
    useProgramsStore.prepareReplacement(programs, updated),
  ]

  replaceStoreFiles(files)
  files.forEach((f) => f.publish())

  return workout.id
}
