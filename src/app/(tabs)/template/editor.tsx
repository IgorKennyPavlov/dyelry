import { useLocalSearchParams } from 'expo-router'

import { SessionEditor } from '@/features/workouts/session-editor'

const TemplateEditorPage = () => {
  const { sessionID } = useLocalSearchParams<{ sessionID?: string }>()
  return <SessionEditor key={sessionID} sessionID={sessionID} isTemplate />
}

export default TemplateEditorPage
