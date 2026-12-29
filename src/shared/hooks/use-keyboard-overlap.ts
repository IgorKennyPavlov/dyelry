import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { Keyboard, type View } from 'react-native'

export const useKeyboardOverlap = () => {
  const viewport = useRef<ComponentRef<typeof View>>(null)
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

  return { viewport, overlap, updateInset }
}
