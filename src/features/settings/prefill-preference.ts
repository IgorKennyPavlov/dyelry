import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'

import { attemptAsync } from '@/global/attempt'

const key = 'prefillNewSets'

interface IPreference {
  enabled: boolean
  saving: boolean
}

export const usePrefillPreference = create<IPreference>(() => ({ enabled: true, saving: false }))

export const prefillReady = attemptAsync(() => AsyncStorage.getItem(key)).then((result) => {
  if (!result.ok) console.warn('Could not read set preference', result.error)
  usePrefillPreference.setState({ enabled: !result.ok || result.value !== 'false' })
  return true
})

export const savePrefill = async (enabled: boolean) => {
  if (usePrefillPreference.getState().saving) return true
  usePrefillPreference.setState({ saving: true })
  const result = await attemptAsync(() => AsyncStorage.setItem(key, String(enabled)))
  usePrefillPreference.setState(result.ok ? { enabled, saving: false } : { saving: false })
  return result.ok
}
