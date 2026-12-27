import { useEffect, useRef, useState, type ComponentRef } from 'react'
import type { FlatList, View } from 'react-native'
import { Keyboard, TextInput } from 'react-native'

export const useReportKeyboard = <T>() => {
  const viewport = useRef<ComponentRef<typeof View>>(null)
  const list = useRef<FlatList<T>>(null)
  const offset = useRef(0)
  const [overlap, setOverlap] = useState(0)

  // Android can resize the window or overlay the list in edge-to-edge mode.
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
    const frame = viewport.current
    if (!input || !frame || !Keyboard.isVisible()) return
    input.measureInWindow((_, fieldTop, _width, height) => {
      if (input !== TextInput.State.currentlyFocusedInput()) return
      frame.measureInWindow((_x, top, _w, available) => {
        const y = fieldTop - top
        const bottom = Math.min(available, (Keyboard.metrics()?.screenY ?? Infinity) - top)
        if (input === TextInput.State.currentlyFocusedInput() && (y < 0 || y + height + 48 > bottom)) {
          list.current?.scrollToOffset({ offset: Math.max(0, offset.current + y - 24), animated: false })
        }
      })
    })
  }
  return { viewport, list, overlap, updateInset, revealField, offset }
}
