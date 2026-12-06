import { createSessionStore } from './create-session-store'
import { SESSIONS } from '../keys'

export const useSessionsStore = createSessionStore(SESSIONS)
