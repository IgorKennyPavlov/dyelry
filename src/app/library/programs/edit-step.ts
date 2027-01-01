import { produce } from 'immer'

import { configuration, type TMovements } from '@/shared/movements'
import { compatible } from '@/shared/prescription'
import { programTitles, type TProgram, type TStep } from '@/shared/programs/program'

interface IStepForm {
  title: string
  guidance: string
  days: string
  exercises: TStep['exercises']
}

export const editStep = (program: TProgram, step: TStep, form: IStepForm, settings: TMovements) => {
  const index = program.steps.indexOf(step)
  if (index < 0) throw Error('Step unavailable')

  return produce(program, (draft) => {
    const target = draft.steps[index]
    target.title = form.title.trim()
    if ((target.guidance ?? '') !== form.guidance) target.guidance = form.guidance

    if (form.days === '') delete target.restDaysAfter
    else target.restDaysAfter = /^\d+$/.test(form.days) ? Number(form.days) : NaN

    form.exercises.forEach((entry, position) => editExercise(target.exercises[position], step.exercises[position], entry))

    const renamed = target.exercises.filter((exercise, position) => exercise.title !== step.exercises[position].title)
    if (renamed.length) draft.requirements = updatedRequirements(program, draft.steps, renamed, settings)
  })
}

type TExercise = TStep['exercises'][number]

const editExercise = (exercise: TExercise, original: TExercise, entry: TExercise) => {
  if ((original.guidance ?? '') !== (entry.guidance ?? '')) exercise.guidance = entry.guidance
  if (entry.sets !== original.sets) exercise.sets = entry.sets

  const title = entry.title.trim()
  if (title === original.title) return

  exercise.title = title
  delete exercise.originalRequirement
}

const updatedRequirements = (program: TProgram, steps: TStep[], renamed: TStep['exercises'], settings: TMovements) => {
  const requirements = new Map(Object.entries(program.requirements))

  renamed.forEach(({ title }) => {
    const data = configuration(settings, title)
    if (!data) return

    const { trackingMode, unilateral, bodyWeightRate } = data
    requirements.set(title, { trackingMode, unilateral, bodyWeightRate: bodyWeightRate ?? undefined })
  })

  const titles = new Set(programTitles(steps))
  return Object.fromEntries([...requirements].filter(([title]) => titles.has(title)))
}

export const invalidSetLabel = (exercises: TStep['exercises'], settings: TMovements) => {
  const invalid = exercises.map(({ title, sets }, index) => {
    const local = configuration(settings, title.trim())
    const set = sets.findIndex((item) => !compatible(item.prescription ?? {}, local))
    if (set >= 0) return `${index + 1}. ${title.trim()} #${set + 1}`
  })

  return invalid.find(Boolean)
}
