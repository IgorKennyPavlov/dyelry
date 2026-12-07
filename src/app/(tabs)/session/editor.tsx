import { useLocalSearchParams } from 'expo-router'

import { SessionEditor } from '@/features/workouts/session-editor'

type TSessionEditorParams = { sessionID?: string }

const SessionEditorPage = () => {
  const { sessionID } = useLocalSearchParams<TSessionEditorParams>()
  return <SessionEditor key={sessionID} sessionID={sessionID} />
}

export default SessionEditorPage
