import { useLocalSearchParams } from 'expo-router'

import { SessionEditor } from '@/features/workouts/session-editor'

type TSessionEditorParams = { sessionID?: string }

const TemplateEditorPage = () => {
  const { sessionID } = useLocalSearchParams<TSessionEditorParams>()
  return <SessionEditor key={sessionID} sessionID={sessionID} isTemplate />
}

export default TemplateEditorPage
