import { useLocalSearchParams } from 'expo-router'

import { SessionEditor } from '@/features/workouts/session-editor'

const SessionEditorPage = () => {
  const { sessionID } = useLocalSearchParams<{ sessionID?: string }>()
  return <SessionEditor key={sessionID} sessionID={sessionID} />
}

export default SessionEditorPage
