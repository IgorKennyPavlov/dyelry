import { SESSIONS, TEMPLATES } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

export const useAllSessionData = () => {
  const { [SESSIONS]: sessions } = useSessionsStore()
  const { [TEMPLATES]: templates } = useTemplatesStore()
  return [...sessions, ...templates]
}
