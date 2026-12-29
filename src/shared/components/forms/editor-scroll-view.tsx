import { useRef, type ComponentRef, type PropsWithChildren } from 'react'
import { Keyboard, ScrollView, TextInput, View } from 'react-native'

import { useKeyboardOverlap } from '@/shared/hooks/use-keyboard-overlap'

export const EditorScrollView = ({ children }: PropsWithChildren) => {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const { viewport, overlap, updateInset } = useKeyboardOverlap()

  const revealField = () => {
    const input = TextInput.State.currentlyFocusedInput()
    const content = scroll.current?.getInnerViewRef()
    if (!input || !content || !Keyboard.isVisible()) return
    input.measureLayout(content, (_x, y) => {
      // Leave room below search for the first choice, even when the keyboard was already open.
      if (input === TextInput.State.currentlyFocusedInput()) scroll.current?.scrollTo({ y: Math.max(0, y - 48) })
    })
  }

  return (
    <View ref={viewport} collapsable={false} className="flex-1" onLayout={updateInset}>
      <ScrollView
        ref={scroll}
        style={{ marginBottom: overlap }}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="p-4"
        onLayout={revealField}
        onFocus={revealField}
      >
        {children}
      </ScrollView>
    </View>
  )
}
