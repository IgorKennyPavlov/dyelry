import { SESSIONS, TEMPLATES } from '../../store/keys'
import { useSessionsStore } from '../../store/persistent-store/sessions-store'
import { useTemplatesStore } from '../../store/persistent-store/templates-store'

export const useAllSessionData = () => {
  const { [SESSIONS]: sessions } = useSessionsStore()
  const { [TEMPLATES]: templates } = useTemplatesStore()
  return [...sessions, ...templates]
}
