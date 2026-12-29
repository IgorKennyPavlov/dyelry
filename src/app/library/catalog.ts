import { MusclesReadable, TrackingModes, type TMuscle, type TTrackingMode } from '@/shared/constants'
import type { IExerciseDataProps, ISessionProps } from '@/shared/types'

export interface ILibraryOptions {
  query: string
  muscle?: TMuscle
  missing?: boolean
  mode?: TTrackingMode
  side?: 'unilateral' | 'bilateral'
  sort?: 'name' | 'sets' | 'recent'
}

export const countLibraryFilters = ({ muscle, missing, mode, side }: ILibraryOptions) => [muscle, missing, mode, side].filter(Boolean).length

type TMetadata = Record<string, IExerciseDataProps>
type TMuscleLabel = (muscle: TMuscle) => string

const describe = (title: string, data: TMetadata) => {
  const entry = Object.hasOwn(data, title) ? data[title] : undefined
  const muscles = Array.from(MusclesReadable.keys()).filter((key) => entry?.loadingDistribution[key] !== undefined)
  return { title, muscles, mode: entry?.trackingMode ?? TrackingModes.Reps, unilateral: !!entry?.unilateral }
}

export type TMovement = ReturnType<typeof describe>

const matches = (value: string, query: string) => value.toLowerCase().includes(query.trim().toLowerCase())

export const findTemplates = (templates: ISessionProps[], data: TMetadata, options: ILibraryOptions) => {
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
  data: TMetadata,
  label: TMuscleLabel,
  options: ILibraryOptions,
) => {
  const recent = new Map<string, number>()
  sessions.forEach((session) =>
    session.exercises?.forEach(({ title, sets }) =>
      sets?.forEach((set) => {
        if (!set.planned && set.start && Number.isFinite(set.start.valueOf()))
          recent.set(title, Math.max(recent.get(title) ?? -Infinity, set.start.valueOf()))
      }),
    ),
  )
  const titles = new Set([...sessions, ...templates].flatMap((session) => session.exercises?.map((item) => item.title) ?? []))
  const rows = Array.from(titles, (title) => describe(title, data)).filter(
    (item) =>
      (matches(item.title, options.query) || item.muscles.some((key) => matches(label(key), options.query))) &&
      (!options.muscle || item.muscles.includes(options.muscle)) &&
      (!options.missing || !item.muscles.length) &&
      (!options.mode || options.mode === item.mode) &&
      (!options.side || item.unilateral === (options.side === 'unilateral')),
  )
  return rows.sort((a, b) => {
    if (options.sort === 'recent') {
      const difference = (recent.get(b.title) ?? -Infinity) - (recent.get(a.title) ?? -Infinity)
      if (difference) return difference
    }
    if (options.sort !== 'name') {
      const described = Number(Object.hasOwn(data, a.title)) - Number(Object.hasOwn(data, b.title))
      if (described) return described
      return a.title < b.title ? -1 : Number(a.title > b.title)
    }
    return a.title.localeCompare(b.title)
  })
}
