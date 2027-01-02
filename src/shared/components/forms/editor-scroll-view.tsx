import { useRef, type ComponentRef, type PropsWithChildren } from 'react'
import { Keyboard, ScrollView, TextInput, View, type ScrollViewProps } from 'react-native'

import { useKeyboardOverlap } from '@/shared/hooks/use-keyboard-overlap'

interface IEditorScrollProps extends PropsWithChildren {
  contentClassName?: string
  keyboardDismissMode?: ScrollViewProps['keyboardDismissMode']
}

export const EditorScrollView = ({ children, contentClassName = 'p-4', keyboardDismissMode }: IEditorScrollProps) => {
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
        keyboardDismissMode={keyboardDismissMode}
        contentContainerClassName={contentClassName}
        onLayout={revealField}
        onFocus={revealField}
      >
        {children}
      </ScrollView>
    </View>
  )
}
