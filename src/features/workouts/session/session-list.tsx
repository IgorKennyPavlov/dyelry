import AntIcon from '@expo/vector-icons/AntDesign'
import { useRouter } from 'expo-router'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FlatList,
  View,
  type GestureResponderEvent,
  type ListRenderItemInfo,
  Text,
  Pressable,
  Animated,
  useWindowDimensions,
  TextInput,
} from 'react-native'

import { SessionListItem } from '../session-list-item'
import { useWorkoutBrowse } from '../workout-browse-provider'
import { weekSwipeDirection } from './week-swipe'

import { ActionButton } from '@/components/action-button'
import { DatePicker } from '@/components/forms/date-picker'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { useSelectedWeek } from '@/global/hooks/use-selected-week'
import { useHorizontalSwipeAnimation } from '@/global/hooks/use-swipe'
import { filterSessions } from '@/global/hooks/weekly-sessions'
import type { ISessionProps } from '@/global/types'
import { SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

type TWeeklyProps = { selectedID?: string }
export const SessionList = ({ selectedID }: TWeeklyProps) => {
  const router = useRouter()
  const { appearance, colors } = useAppAppearance()
  const { t } = useTranslation()
  const { [SESSIONS]: sessions } = useSessionsStore()
  const { query, setQuery, store, listProps } = useWorkoutBrowse<ISessionProps>()
  const { week, targetDate, shiftWeek, selectDate } = useSelectedWeek(sessions, store)
  const { monday, sunday, weekSessions } = week

  const { animateSwipe, animatedXPos } = useHorizontalSwipeAnimation()
  const { width } = useWindowDimensions()
  const [screenWidth, setWidth] = useState(width)

  const matches = useMemo(() => filterSessions(weekSessions, query), [weekSessions, query])

  const list = listProps.ref
  const origin = useRef({ x: 0, y: 0 })
  const ignoreSwipe = useRef(false)
  const animating = useRef(false)

  const beginTouch = ({ nativeEvent }: GestureResponderEvent) => {
    origin.current = { x: nativeEvent.pageX, y: nativeEvent.pageY }
    ignoreSwipe.current = animating.current
    return false
  }

  const captureHorizontalDrag = ({ nativeEvent }: GestureResponderEvent) => {
    if (nativeEvent.touches.length !== 1) ignoreSwipe.current = true
    const dx = Math.abs(nativeEvent.pageX - origin.current.x)
    const dy = Math.abs(nativeEvent.pageY - origin.current.y)
    if (dy >= 10 && dy >= dx) ignoreSwipe.current = true
    return !ignoreSwipe.current && dx >= 12 && dx >= 2 * dy
  }

  const finishSwipe = ({ nativeEvent }: GestureResponderEvent) => {
    const direction = weekSwipeDirection(nativeEvent.pageX - origin.current.x, nativeEvent.pageY - origin.current.y, screenWidth)
    if (!direction || ignoreSwipe.current || animating.current) return
    animating.current = true
    animateSwipe(-direction * screenWidth, direction * screenWidth, () => {
      list.current?.scrollToOffset({ offset: 0, animated: false })
      shiftWeek(direction)
      animating.current = false
    })
  }

  const addSession = useCallback(() => {
    router.push(`/session/editor`)
  }, [router])

  const targetWeek = useMemo(() => {
    const o: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' }
    const mondayString = monday.toLocaleDateString('ru-RU', o)
    const sundayString = sunday.toLocaleDateString('ru-RU', o)
    return `${mondayString} - ${sundayString}`
  }, [monday, sunday])

  return (
    <>
      <Animated.View
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        className="flex-1"
        style={{ transform: [{ translateX: animatedXPos }] }}
        onStartShouldSetResponderCapture={beginTouch}
        onMoveShouldSetResponderCapture={captureHorizontalDrag}
        onResponderRelease={finishSwipe}
      >
        <FlatList
          {...listProps}
          data={matches}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListHeaderComponent={
            <View className="gap-2 py-2">
              <View className="flex-row justify-between items-center px-2">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('action.previousWeek')}
                  className="justify-center items-center w-[48px] min-h-[54px] active:opacity-60"
                  onPress={() => shiftWeek(-1)}
                >
                  <AntIcon size={32} name="left-circle" className="!text-icon-indicator" />
                </Pressable>
                <DatePicker
                  className="flex-1 px-1"
                  displayValue={targetWeek}

                  value={targetDate}
                  onChange={selectDate}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('action.nextWeek')}
                  className="justify-center items-center w-[48px] min-h-[54px] active:opacity-60"
                  onPress={() => shiftWeek(1)}
                >
                  <AntIcon size={32} name="right-circle" className="!text-icon-indicator" />
                </Pressable>
              </View>

              <View className="mx-4 flex-row items-center rounded-[14px] border border-outline-row bg-surface-menu">
                <TextInput
                  onTouchStart={() => {
                    ignoreSwipe.current = true
                  }}
                  accessibilityLabel={t('list.session.search')}
                  placeholderTextColor={colors.content.primary}
                  keyboardAppearance={appearance}
                  placeholder={t('list.session.searchHint')}
                  className="min-h-[48px] flex-1 px-3 text-base text-content-primary"
                  value={query}
                  onChangeText={setQuery}
                />
                {!!query && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('list.session.clear')}
                    className="w-[48px] min-h-[48px] items-center justify-center active:opacity-60"
                    onPress={() => setQuery('')}
                  >
                    <AntIcon name="close" size={22} className="!text-icon-affordance" />
                  </Pressable>
                )}
              </View>
            </View>
          }
          ListEmptyComponent={
            <Text className="text-content-primary text-center text-lg p-6">
              {weekSessions.length ? t('list.session.noMatches') : t('list.session.empty.title')}
            </Text>
          }
          renderItem={(props: ListRenderItemInfo<ISessionProps>) => (
            <SessionListItem selected={selectedID === props.item.id} inPane={!!selectedID} {...props} />
          )}
        />
      </Animated.View>
      <ActionButton title={t('action.addSession')} onPress={addSession} />
    </>
  )
}
