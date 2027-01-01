import type { TProgram } from '@/shared/programs/program'
import type { IExerciseDataProps, ISessionProps, ISetProps } from '@/shared/types'

export const QA_PACKAGE = 'com.ipdev.dyelry.e2e'
export const QA_AVD = 'Fold7_DYELry_E2E'
export const SOURCE = 'Alpha'

export type TFixture = 'legacy' | 'base' | 'assisted' | 'completed' | 'unassigned' | 'effort' | 'prefill' | 'steps' | 'progression'

export interface IFixtures {
  sessions: ISessionProps[]
  templates: ISessionProps[]
  programs?: TProgram[]
  exerciseData: Record<string, IExerciseDataProps>
}

const benchSet = (kind: TFixture): ISetProps => {
  // Undated sessions stay in the current list at every local day boundary.
  if (kind === 'base') return { id: 'set', weight: 60, reps: 8 }
  const start = new Date(Date.now() - 60_000)
  const set = { id: 'trial', reps: 8, start, end: new Date(start.getTime() + 30_000) }
  return kind === 'assisted' ? { ...set, bodyLoad: { kind: 'assisted', body: 80, amount: 55 } } : { ...set, weight: 60 }
}

export const fixtures = (kind: TFixture): IFixtures => {
  const bench: IExerciseDataProps = { trackingMode: 'Reps', tensionPercentage: 75, loadingDistribution: { Pecs: 80 } }
  if (kind === 'progression') {
    const sessions = [60, 65].map((weight, i) => {
      const start = new Date(Date.now() - (1 - i) * 86400000 - 60000)
      const set = { id: 'trial', reps: 8, weight, start, end: new Date(+start + 30000), feels: 'Ok' as const, comment: 'secret' }
      return { id: 'trial' + i, title: SOURCE, exercises: [{ id: 'lift', title: 'Bench', sets: [set] }] }
    })
    return { sessions, templates: [], exerciseData: { Bench: bench } }
  }

  if (kind === 'steps') {
    const steps = Array.from({ length: 96 }, (_, i) => ({
      id: 'workout' + i,
      title: 'Series',
      restDaysAfter: 1,
      taken: i === 31,
      exercises: [{ id: 'exercise' + i, title: i === 93 ? 'Pullover' : 'Bench', sets: [{ id: 'set' + i }] }],
    }))

    return { ...fixtures('base'), programs: [{ id: 'extended', title: 'Extended', next: 31, requirements: {}, steps }] }
  }

  if (kind === 'prefill') {
    const now = Date.now()

    const interval = (offset: number) => ({ id: String(offset), start: new Date(now - offset * 1000), end: new Date(now - (offset - 5) * 1000) })

    return {
      sessions: [
        {
          id: 'source',
          title: SOURCE,
          exercises: [
            {
              id: 'first',
              title: 'Bench',
              sets: [
                { ...interval(55), side: 'Left', weight: 70, reps: 5 },
                { ...interval(45), side: 'Right', weight: 77, reps: 4 },
                { ...interval(25), side: 'Left', prescription: { weight: [60, 80], reps: 9 } },
              ],
            },
            { id: 'second', title: 'Bench', sets: [{ ...interval(35), side: 'Left', weight: 78, reps: 7 }] },
            { id: 'other', title: 'Row', sets: [{ ...interval(10), weight: 40, reps: 12 }] },
          ],
        },
      ],
      templates: [],
      exerciseData: { Bench: { ...bench, unilateral: true } },
    }
  }
  if (kind === 'assisted') bench.bodyWeightRate = 65
  return {
    sessions: [
      {
        id: 'source',
        title: SOURCE,
        exercises: [
          { id: 'press', title: 'Bench', sets: [benchSet(kind)] },
          ...(kind === 'effort'
            ? [{ id: 'later', title: 'Row', sets: [{ id: 'later', start: new Date(Date.now() - 20000), end: new Date(), weight: 40, reps: 10 }] }]
            : []),
        ],
      },
    ],
    templates:
      kind === 'base'
        ? Array.from({ length: 12 }, (_, i) => ({
            id: String(i),
            title: `Plan${String(i).padStart(2, '0')}`,
            exercises: [{ id: `item${i}`, title: `Movement${i}`, sets: [] }],
          }))
        : [],
    exerciseData: kind === 'unassigned' ? {} : { Bench: bench },
  }
}
