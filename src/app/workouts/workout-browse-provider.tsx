import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { useCallback, useRef, createContext, useContext, useState, type PropsWithChildren } from 'react'
import type { FlatList, NativeSyntheticEvent, NativeScrollEvent } from 'react-native'
import { createStore, useStore } from 'zustand'

import { getLastMonday } from '@/app/sessions/session-list/weekly-sessions'

interface IBrowseState {
  isTemplate: boolean
  date: Date
  queries: Record<string, string>
  offsets: Map<string, number>
}

const createBrowseStore = (isTemplate: boolean) =>
  createStore<IBrowseState>(() => ({ isTemplate, date: getLastMonday(new Date()), queries: {}, offsets: new Map() }))
const BrowseContext = createContext<ReturnType<typeof createBrowseStore> | null>(null)

interface IBrowseProviderProps extends PropsWithChildren {
  isTemplate?: boolean
}

export const useIsTemplate = () => useContext(BrowseContext)!.getState().isTemplate
export const WorkoutBrowseProvider = ({ children, isTemplate = false }: IBrowseProviderProps) => {
  const [store] = useState(() => createBrowseStore(isTemplate))
  return <BrowseContext.Provider value={store}>{children}</BrowseContext.Provider>
}

export const useWorkoutBrowse = <T,>(...ids: string[]) => {
  const store = useContext(BrowseContext)!
  const key = JSON.stringify(ids)
  const query = useStore(store, (state) => state.queries[key] ?? '')
  const { offsets } = store.getState()
  const navigation = useNavigation()
  const pending = useRef<number | undefined>(undefined)
  const ref = useRef<FlatList<T>>(null)
  const setQuery = (value: string) => {
    pending.current = undefined
    store.setState(({ queries }) => ({ queries: { ...queries, [key]: value } }))
  }
  // FlatList may only have measured its first batch. Keep the requested offset
  // until native scrolling reaches it, or the user takes control.
  const restore = useCallback(() => {
    if (pending.current !== undefined) ref.current?.scrollToOffset({ offset: pending.current, animated: false })
  }, [])
  // The same list can be scrolled in the child route before Back.
  useFocusEffect(
    useCallback(() => {
      pending.current = offsets.get(key)
      restore()
    }, [key, offsets, restore]),
  )
  return {
    query,
    setQuery,
    store,
    listProps: {
      ref,
      onLayout: restore,
      onContentSizeChange: restore,
      onScrollBeginDrag: () => {
        pending.current = undefined
      },
      onScroll: ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!navigation.isFocused()) return
        const y = Math.max(0, nativeEvent.contentOffset.y)
        if (pending.current !== undefined && Math.abs(pending.current - y) > 1) return
        pending.current = undefined
        offsets.set(key, y)
      },
    },
  }
}
