import { z } from 'zod'

import { settingsSchema, type TSettings } from './app-settings'
import { PREFERENCES, PROFILE_STORES, SETTINGS } from './keys'
import { preferencesSchema } from './weekly-targets'
import { decodeWorkout } from './workout-json'

import { attempt } from '@/shared/attempt'
import type { TProgram } from '@/shared/programs/program'
import { incompatibleTitles } from '@/shared/programs/requirements'

export const collections = [...PROFILE_STORES, SETTINGS] as const
export type TCollection = (typeof collections)[number]
interface IValid {
  status: 'valid'
  text: string
  count?: number
  settings?: TSettings
}
interface IInvalid {
  status: 'invalid'
  reason: string
}
export type TEntry = IValid | IInvalid
export type TEntries = Partial<Record<TCollection, TEntry>>
export interface IBackup {
  exportedAt: string
  entries: TEntries
}
const portable = z.strictObject({
  format: z.literal('DYELry'),
  version: z.literal(1),
  exportedAt: z.iso.datetime(),
  collections: z.partialRecord(z.enum(collections), z.unknown()),
})

export const validateEntry = (key: TCollection, text: string): IValid => {
  if (key === SETTINGS) {
    const settings = settingsSchema.parse(JSON.parse(text))
    return { status: 'valid', settings, text: JSON.stringify(settings) }
  }
  if (key === PREFERENCES) {
    const value = preferencesSchema.parse(JSON.parse(text))
    const count = Object.values(value.weeklyTargets).reduce((n, target) => n + Object.keys(target).length, 0)
    return { status: 'valid', count, text: JSON.stringify(value) }
  }
  const envelope = decodeWorkout(text, key, 'Import ' + key)
  const data = envelope.state[key]
  // A workout file can contain unrelated fields. Only carry the chosen collection.
  return { status: 'valid', count: Object.keys(data as object).length, text: JSON.stringify({ version: envelope.version, state: { [key]: data } }) }
}
export const inspectEntry = (read: () => IValid): TEntry => {
  const result = attempt(read)
  if (result.ok) return result.value
  const { error } = result
  const reason = error instanceof z.ZodError ? error.issues[0].path.join('.') + ' ' + error.issues[0].message : String(error)
  return { status: 'invalid', reason }
}

export const decodeBackup = (text: string): IBackup => readBackup(JSON.parse(text))

export const readBackup = (input: unknown): IBackup => {
  const { exportedAt, collections: source } = portable.parse(input)
  const keys = collections.filter((key) => Object.hasOwn(source, key))
  if (!keys.length) throw Error('Empty backup')
  const entries = Object.fromEntries(keys.map((key) => [key, inspectEntry(() => validateEntry(key, JSON.stringify(source[key])))]))
  return { exportedAt, entries }
}

export const selectedEntries = (entries: TEntries, selected: readonly TCollection[]) => {
  if (!selected.length) throw Error('Empty selection')
  return selected.map((key) => {
    const entry = entries[key]
    if (entry?.status !== 'valid') throw Error('Unavailable collection')
    return { key, entry }
  })
}

export const encodeBackup = (entries: TEntries, selected: readonly TCollection[], date: Date) => {
  const data = Object.fromEntries(selectedEntries(entries, selected).map(({ key, entry }) => [key, JSON.parse(entry.text)]))
  return JSON.stringify({ format: 'DYELry', version: 1, exportedAt: date.toISOString(), collections: data }, null, 2)
}

export const erasesData = (entry: TEntry | undefined, local: TEntry | undefined) =>
  entry?.status === 'valid' && entry.count === 0 && (local?.status !== 'valid' || !!local.count)

export const defaultSelection = (incoming: TEntries, local?: TEntries) =>
  collections.filter((key) => incoming[key]?.status === 'valid' && (!local || !erasesData(incoming[key], local[key])))

export const restoreWarnings = (incoming: TEntries, local: TEntries, selected: TCollection[]) => {
  if (!selected.includes('programs') && !selected.includes('exerciseData')) return []

  const movements = (selected.includes('exerciseData') ? incoming : local).exerciseData
  const programs = (selected.includes('programs') ? incoming : local).programs
  if (programs?.status !== 'valid') return []

  const data = movements?.status === 'valid' ? JSON.parse(movements.text).state.exerciseData : {}
  const values: TProgram[] = JSON.parse(programs.text).state.programs

  return Array.from(new Set(values.flatMap((p) => incompatibleTitles(p, data))))
}
