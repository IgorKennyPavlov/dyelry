import type { ISessionProps } from '@/global/types'

export const copyTemplateToSession = ({ title, exercises }: ISessionProps, createID: () => string): ISessionProps => ({
  id: createID(),
  title,
  exercises: exercises?.map(({ title, sets }) => ({
    id: createID(),
    title,
    sets: sets?.map(({ side }) => ({ id: createID(), ...(side && { side }), planned: true })),
  })),
})
