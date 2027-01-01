import { MusclesReadable, TrackingModes, type TMuscle, type TTrackingMode } from '@/shared/constants'
import { groupBy } from '@/shared/group-by'
import { movementNames, configuration, type TMovements } from '@/shared/movements'
import type { IExerciseProps, ISessionProps } from '@/shared/types'

export interface ILibraryOptions {
  query: string
  muscle?: TMuscle
  missing?: boolean
  mode?: TTrackingMode
  side?: 'unilateral' | 'bilateral'
  sort?: 'name' | 'sets' | 'recent'
}

export const countLibraryFilters = ({ muscle, missing, mode, side }: ILibraryOptions) => [muscle, missing, mode, side].filter(Boolean).length

type TMuscleLabel = (muscle: TMuscle) => string

const describe = (title: string, data: TMovements) => {
  const entry = configuration(data, title)
  const muscles = Array.from(MusclesReadable.keys()).filter((key) => entry?.loadingDistribution[key] !== undefined)
  return { title, muscles, mode: entry?.trackingMode ?? TrackingModes.Reps, unilateral: !!entry?.unilateral }
}

export type TMovement = ReturnType<typeof describe>

const matches = (value: string, query: string) => value.toLowerCase().includes(query.trim().toLowerCase())

export const findTemplates = (templates: ISessionProps[], data: TMovements, options: ILibraryOptions) => {
  const rows = templates
    .map((template) => {
      const exercises = template.exercises ?? []
      const sets = exercises.reduce((total, item) => total + (item.sets?.length ?? 0), 0)
      return { template, sets }
    })
    .filter(({ template }) => {
      const exercises = template.exercises ?? []
      return (
        (matches(template.title ?? '', options.query) || exercises.some((item) => matches(item.title, options.query))) &&
        (!options.muscle || exercises.some((item) => options.muscle && describe(item.title, data).muscles.includes(options.muscle)))
      )
    })
  if (options.sort === 'sets') rows.sort((a, b) => b.sets - a.sets)
  if (options.sort === 'name') rows.sort((a, b) => (a.template.title ?? '').localeCompare(b.template.title ?? ''))
  return rows
}

export const findExercises = (
  sessions: ISessionProps[],
  templates: ISessionProps[],
  data: TMovements,
  label: TMuscleLabel,
  options: ILibraryOptions,
) => {
  const recent = options.sort === 'recent' ? latestStarts(sessions) : undefined
  const titles = movementNames([...sessions, ...templates], data)
  const rows = Array.from(titles, (title) => describe(title, data)).filter(
    (item) =>
      (matches(item.title, options.query) || item.muscles.some((key) => matches(label(key), options.query))) &&
      (!options.muscle || item.muscles.includes(options.muscle)) &&
      (!options.missing || !item.muscles.length) &&
      (!options.mode || options.mode === item.mode) &&
      (!options.side || item.unilateral === (options.side === 'unilateral')),
  )

  return rows.sort((a, b) => {
    if (recent) {
      const difference = (recent.get(b.title) ?? -Infinity) - (recent.get(a.title) ?? -Infinity)
      if (difference) return difference
    }
    if (options.sort !== 'name') {
      const described = Number(!!configuration(data, a.title)) - Number(!!configuration(data, b.title))
      if (described) return described
      return a.title < b.title ? -1 : Number(a.title > b.title)
    }
    return a.title.localeCompare(b.title)
  })
}

const latestStarts = (sessions: ISessionProps[]) => {
  const exercises = sessions.flatMap((session) => session.exercises ?? [])
  const byTitle = groupBy(exercises, (exercise) => exercise.title)

  return new Map(Array.from(byTitle, ([title, matches]) => [title, lastRecordedStart(matches)]))
}

const lastRecordedStart = (exercises: IExerciseProps[]) =>
  exercises
    .flatMap((exercise) => exercise.sets ?? [])
    .reduce((latest, set) => {
      if (set.planned || !set.start) return latest

      const start = set.start.valueOf()
      return Number.isFinite(start) ? Math.max(latest, start) : latest
    }, -Infinity)
