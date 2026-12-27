import type { ISessionProps } from '@/global/types'

const REPLACER = ['id', 'title', 'exercises', 'sets', 'weight', 'reps', 'side']

export const copyToTemplate = (source: ISessionProps, createID: () => string, copyLabel: string): ISessionProps => {
  const saved = JSON.stringify(source, REPLACER)
  const copy: ISessionProps = JSON.parse(saved, (key: string, value: unknown) => (key === 'id' ? createID() : value))
  return { ...copy, title: `${copy.title ?? ''}(${copyLabel})` }
}
