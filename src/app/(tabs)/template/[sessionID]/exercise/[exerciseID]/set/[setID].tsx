import { useLocalSearchParams } from 'expo-router'

import { SetEditor } from '@/features/workouts/sets/set-editor'

type TSetEditorParams = { sessionID: string; exerciseID: string; setID: string }

const TemplateSetEditorPage = () => {
  const { sessionID, exerciseID, setID } = useLocalSearchParams<TSetEditorParams>()
  return <SetEditor key={JSON.stringify([sessionID, exerciseID, setID])} sessionID={sessionID} exerciseID={exerciseID} setID={setID} isTemplate />
}

export default TemplateSetEditorPage
