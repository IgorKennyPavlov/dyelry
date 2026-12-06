import { createSessionStore } from './create-session-store'
import { TEMPLATES } from '../keys'

export const useTemplatesStore = createSessionStore(TEMPLATES)
