import { getLocales } from 'expo-localization'
import { z } from 'zod'
import { create } from 'zustand'

import { SETTINGS } from './keys'
import { replaceStoreFile, resolveStoreFile } from './store-files'

import { attempt } from '@/shared/attempt'

export const appearancePreferences = ['light', 'dark', 'system'] as const
export const settingsSchema = z.strictObject({
  version: z.literal(1),
  language: z.enum(['en-US', 'ru-RU']),
  appearance: z.enum(appearancePreferences),
  prefillNewSets: z.boolean(),
  confirmStop: z.boolean().optional(),
  gamification: z.boolean().optional(),
  refresh: z.enum(['manual', 'daily', 'weekly', 'monthly']).optional(),
  audibleCues: z.boolean().optional(),
})
export type TSettings = z.infer<typeof settingsSchema>
export type TAppearancePreference = TSettings['appearance']

const defaults: TSettings = {
  version: 1,
  appearance: 'system',
  prefillNewSets: true,
  language: getLocales()[0]?.languageTag === 'ru-RU' ? 'ru-RU' : 'en-US',
}
export const readSettings = () => {
  const file = resolveStoreFile(SETTINGS)
  return file.exists ? settingsSchema.parse(JSON.parse(file.textSync())) : defaults
}
const load = () => {
  const result = attempt(readSettings)
  return result.ok ? { settings: result.value, failed: false } : { settings: defaults, failed: true }
}
export const useAppSettings = create(() => load())
export const reloadSettings = () => useAppSettings.setState(load())

export const updateSettings = (update: Partial<TSettings>) => {
  const { failed, settings } = useAppSettings.getState()
  const next = settingsSchema.parse({ ...(failed ? readSettings() : settings), ...update })
  replaceStoreFile(SETTINGS, JSON.stringify(next))
  useAppSettings.setState({ settings: next, failed: false })
}
