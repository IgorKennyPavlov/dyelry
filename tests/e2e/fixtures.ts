import type { IExerciseDataProps, ISessionProps, ISetProps } from '@/shared/types'

export const QA_PACKAGE = 'com.ipdev.dyelry.e2e'
export const QA_AVD = 'Fold7_DYELry_E2E'
export const SOURCE = 'Alpha'
export type TFixture = 'legacy' | 'base' | 'assisted' | 'completed' | 'unassigned' | 'effort'

export interface IFixtures {
  sessions: ISessionProps[]
  templates: ISessionProps[]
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
