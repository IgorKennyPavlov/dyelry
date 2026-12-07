import { useLocalSearchParams } from 'expo-router'

import { SetEditor } from '@/features/workouts/sets/set-editor'

const TemplateSetEditorPage = () => {
  const { sessionID, exerciseID, setID } = useLocalSearchParams<{ sessionID: string; exerciseID: string; setID: string }>()
  return <SetEditor key={JSON.stringify([sessionID, exerciseID, setID])} sessionID={sessionID} exerciseID={exerciseID} setID={setID} isTemplate />
}

export default TemplateSetEditorPage
