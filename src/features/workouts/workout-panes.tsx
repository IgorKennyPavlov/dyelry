import { useState, type ReactNode } from 'react'
import { View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { workoutParentWidth } from './workout-layout'

import { useKeyboardOverlap } from '@/global/hooks/use-keyboard-overlap'

interface IWorkoutPanesProps {
  parent?: ReactNode
  children: ReactNode
}

export const WorkoutPanes = ({ parent, children }: IWorkoutPanesProps) => {
  const { viewport, overlap, updateInset } = useKeyboardOverlap()
  const { fontScale } = useWindowDimensions()
  const { left, right } = useSafeAreaInsets()
  const [width, setWidth] = useState(0)
  const pane = parent && workoutParentWidth(width - left - right, fontScale)
  return (
    <View className="flex-1 flex-row" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {pane ? (
        <View
          ref={viewport}
          collapsable={false}
          onLayout={updateInset}
          style={{ width: pane + left, paddingLeft: left, paddingBottom: overlap }}
          className="border-r border-outline-separator"
        >
          {parent}
        </View>
      ) : null}
      <View key="focused" className="flex-1" style={{ paddingRight: pane ? right : 0 }}>
        {children}
      </View>
    </View>
  )
}
