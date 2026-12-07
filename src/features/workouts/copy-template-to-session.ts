import type { ISessionProps } from '@/global/types'

export const copyTemplateToSession = ({ title, exercises }: ISessionProps, createID: () => string): ISessionProps => ({
  id: createID(),
  title,
  exercises: exercises?.map(({ title, sets }) => ({
    id: createID(),
    title,
    sets: sets?.map(({ weight, reps, side }) => ({ id: createID(), weight, reps, side, planned: true })),
  })),
})
