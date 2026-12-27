import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, createContext, useContext, useState, type PropsWithChildren } from 'react'
import type { FlatList, NativeSyntheticEvent, NativeScrollEvent } from 'react-native'
import { createStore, useStore } from 'zustand'

import { getLastMonday } from '@/global/hooks/weekly-sessions'

interface IBrowseState {
  date: Date
  queries: Record<string, string>
  offsets: Map<string, number>
}

const createBrowseStore = () => createStore<IBrowseState>(() => ({ date: getLastMonday(new Date()), queries: {}, offsets: new Map() }))
const BrowseContext = createContext<ReturnType<typeof createBrowseStore> | null>(null)

export const WorkoutBrowseProvider = ({ children }: PropsWithChildren) => {
  const [store] = useState(createBrowseStore)
  return <BrowseContext.Provider value={store}>{children}</BrowseContext.Provider>
}

export const useWorkoutBrowse = <T,>(...ids: string[]) => {
  const store = useContext(BrowseContext)!
  const key = JSON.stringify(ids)
  const query = useStore(store, (state) => state.queries[key] ?? '')
  const setQuery = (value: string) => store.setState(({ queries }) => ({ queries: { ...queries, [key]: value } }))
  const { offsets } = store.getState()
  const [contentOffset] = useState(() => ({ x: 0, y: offsets.get(key) ?? 0 }))
  const ref = useRef<FlatList<T>>(null)
  // The same list can be scrolled in the child route before Back.
  useFocusEffect(
    useCallback(() => {
      const offset = offsets.get(key)
      if (offset !== undefined) ref.current?.scrollToOffset({ offset, animated: false })
    }, [key, offsets]),
  )
  return {
    query,
    setQuery,
    store,
    listProps: {
      ref,
      contentOffset,
      onScroll: ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
        offsets.set(key, nativeEvent.contentOffset.y)
      },
    },
  }
}
