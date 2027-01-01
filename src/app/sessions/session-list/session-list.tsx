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

import { SessionRow } from './session-row'
import { useSelectedWeek } from './use-selected-week'
import { useHorizontalSwipeAnimation } from './use-swipe'
import { weekSwipeDirection } from './week-swipe'
import { filterSessions } from './weekly-sessions'

import { useWorkoutNavigation } from '@/app/workouts/use-workout-navigation'
import { useWorkoutBrowse } from '@/app/workouts/workout-browse-provider'
import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { ActionButton } from '@/shared/components/action-button'
import { ActionIcon } from '@/shared/components/action-icon'
import { DatePicker } from '@/shared/components/forms/date-picker'
import { PeriodNavigator } from '@/shared/components/period-navigator'
import type { ISessionProps } from '@/shared/types'
import { SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/sessions-store'

type TWeeklyProps = { selectedID?: string }
export const SessionList = ({ selectedID }: TWeeklyProps) => {
  const navigation = useWorkoutNavigation()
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
    navigation.push('EditWorkout', {})
  }, [navigation])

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
              <DatePicker
                className="mx-4"
                value={targetDate}
                onChange={selectDate}
                renderTrigger={(open, expanded) => (
                  <PeriodNavigator
                    expanded={expanded}
                    label={targetWeek}
                    previousLabel={t('action.previousWeek')}
                    nextLabel={t('action.nextWeek')}
                    onPrevious={() => shiftWeek(-1)}
                    onNext={() => shiftWeek(1)}
                    onSelect={open}
                  />
                )}
              />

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
                    <ActionIcon name="close" size={22} className="!text-icon-affordance" />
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
            <SessionRow selected={selectedID === props.item.id} inPane={!!selectedID} {...props} />
          )}
        />
      </Animated.View>
      <ActionButton title={t('action.addSession')} icon="add" onPress={addSession} />
    </>
  )
}
