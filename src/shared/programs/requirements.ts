import type { TProgram, TStep } from './program'
import { configuration, type TMovements } from '../movements'
import { compatible } from '../prescription'

export const incompatibleTitles = (p: TProgram, settings: TMovements, steps = p.steps) => {
  return Array.from(
    new Set(
      steps.flatMap((s) =>
        s.exercises
          .filter((e) => {
            const local = configuration(settings, e.title)
            const wanted = e.originalRequirement ?? (Object.hasOwn(p.requirements, e.title) ? p.requirements[e.title] : undefined)

            return (
              (!local && (wanted?.unilateral || wanted?.bodyWeightRate || wanted?.trackingMode === 'Time')) ||
              e.sets.some((set) => !compatible(set.prescription ?? {}, local))
            )
          })
          .map((e) => e.title),
      ),
    ),
  )
}

export const renamePrograms = (programs: TProgram[], source: string, destination?: string) => {
  let occurrences = 0,
    steps = 0
  const result = programs.map((p) => {
    const before = occurrences
    const requirements = { ...p.requirements }
    const previous = Object.hasOwn(requirements, source) ? requirements[source] : undefined
    const separate = !!destination && p.steps.some((s) => s.exercises.some((e) => e.title === destination))

    const next = p.steps.map((s): TStep => {
      const start = occurrences
      const exercises = s.exercises.map((e) => {
        if (e.title !== source) return e

        occurrences++
        if (!destination) return e

        return { ...e, title: destination, ...(separate && { originalRequirement: e.originalRequirement ?? previous ?? {} }) }
      })
      if (start === occurrences) return s

      steps++

      return { ...s, exercises }
    })
    if (before === occurrences || !destination) return p

    delete requirements[source]

    return { ...p, steps: next, requirements: previous && !separate ? { ...requirements, [destination]: previous } : requirements }
  })

  return { programs: occurrences && destination ? result : programs, steps, occurrences }
}
