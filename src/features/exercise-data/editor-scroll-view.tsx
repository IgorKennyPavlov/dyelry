import { useEffect, useRef, useState, type ComponentRef, type PropsWithChildren } from 'react'
import { Keyboard, ScrollView, TextInput, View } from 'react-native'

export const EditorScrollView = ({ children }: PropsWithChildren) => {
  const viewport = useRef<ComponentRef<typeof View>>(null)
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const [overlap, setOverlap] = useState(0)

  // Edge-to-edge windows can keep the full height. Only reserve the covered portion.
  const updateInset = () => {
    viewport.current?.measureInWindow((_, top, _width, height) => {
      const keyboard = Keyboard.metrics()
      setOverlap(keyboard ? Math.max(0, top + height - keyboard.screenY) : 0)
    })
  }

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', updateInset)
    const hide = Keyboard.addListener('keyboardDidHide', updateInset)
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])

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
