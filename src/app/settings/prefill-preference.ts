import { attempt } from '@/shared/attempt'
import { updateSettings } from '@/store/app-settings'

export const savePrefill = (enabled: boolean) => attempt(() => updateSettings({ prefillNewSets: enabled })).ok
