import type { IContribution } from './weekly-stats'

export type TSort = 'most' | 'least' | 'name'

export const matches = (name: string, query: string) =>
  query
    .trim()
    .toLocaleLowerCase()
    .split(/\s+/)
    .every((word) => name.toLocaleLowerCase().includes(word))

export const rank = <T extends IContribution>(rows: T[], query: string, sort: TSort, locale: string) =>
  rows
    .filter((row) => matches(row.name, query))
    .sort((a, b) => {
      const difference = sort === 'name' ? 0 : sort === 'most' ? b.sets - a.sets : a.sets - b.sets
      return difference || a.name.localeCompare(b.name, locale) || a.id.localeCompare(b.id)
    })
