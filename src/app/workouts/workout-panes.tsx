import { useState, type ReactNode } from 'react'
import { View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { workoutParentWidth } from './workout-layout'

import { useKeyboardOverlap } from '@/shared/hooks/use-keyboard-overlap'

interface IWorkoutPanesProps {
  parent?: ReactNode
  children: ReactNode
}

export const WorkoutPanes = ({ parent, children }: IWorkoutPanesProps) => {
  const { viewport, overlap, updateInset } = useKeyboardOverlap()
  const { width: windowWidth, fontScale } = useWindowDimensions()
  const { left, right } = useSafeAreaInsets()
  const [width, setWidth] = useState(0)
  const pane = parent && workoutParentWidth(Math.min(width, windowWidth) - left - right, fontScale)
  return (
    <View className="flex-1 flex-row" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {pane ? (
        <View
          ref={viewport}
          collapsable={false}
          onLayout={updateInset}
          style={{ width: pane + left, maxWidth: '46%', flexShrink: 1, paddingLeft: left, paddingBottom: overlap, overflow: 'hidden' }}
          className="border-r border-outline-separator"
        >
          {parent}
        </View>
      ) : null}
      {/* Native layout can shrink before JS receives the new dimensions. Let the parent absorb that first pass. */}
      <View
        key="focused"
        style={{
          flexGrow: 1,
          flexBasis: 0,
          minWidth: pane ? 356 * Math.max(1, fontScale) + right : 0,
          maxWidth: '100%',
          paddingRight: pane ? right : 0,
        }}
      >
        {children}
      </View>
    </View>
  )
}
