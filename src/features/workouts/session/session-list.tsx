import AntIcon from '@expo/vector-icons/AntDesign'
import { router } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, View, type ListRenderItemInfo, Text, Pressable, Animated, useWindowDimensions, TextInput } from 'react-native'

import { SessionListItem } from '../session-list-item'

import { ActionButton } from '@/components/action-button'
import { DatePicker } from '@/components/forms/date-picker'
import { useSelectedWeek } from '@/global/hooks/use-selected-week'
import { useHorizontalSwipeAnimation, useSwipe } from '@/global/hooks/use-swipe'
import { filterSessions } from '@/global/hooks/weekly-sessions'
import type { ISessionProps } from '@/global/types'
import { SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export const SessionList = () => {
  const { t } = useTranslation()
  const { [SESSIONS]: sessions } = useSessionsStore()
  const { week, targetDate, shiftWeek, selectDate } = useSelectedWeek(sessions)
  const { monday, sunday, weekSessions } = week

  const { animateSwipe, animatedXPos } = useHorizontalSwipeAnimation()
  const { width: screenWidth } = useWindowDimensions()
  const [query, setQuery] = useState('')
  const matches = useMemo(() => filterSessions(weekSessions, query), [weekSessions, query])

  const { onTouchStart, onTouchEnd } = useSwipe(
    () => animateSwipe(-screenWidth, screenWidth, () => shiftWeek(1)),
    () => animateSwipe(screenWidth, -screenWidth, () => shiftWeek(-1)),
  )

  const addSession = useCallback(() => {
    router.push(`/session/editor`)
  }, [])

  const targetWeek = useMemo(() => {
    const o: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' }
    const mondayString = monday.toLocaleDateString('ru-RU', o)
    const sundayString = sunday.toLocaleDateString('ru-RU', o)
    return `${mondayString} - ${sundayString}`
  }, [monday, sunday])

  return (
    <>
      <Animated.View className="flex-1" style={{ transform: [{ translateX: animatedXPos }] }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <FlatList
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
                  accessibilityLabel={t('list.session.search')}
                  placeholder={t('list.session.search')}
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
          renderItem={(props: ListRenderItemInfo<ISessionProps>) => <SessionListItem {...props} />}
        />
      </Animated.View>
      <ActionButton title={t('action.addSession')} onPress={addSession} />
    </>
  )
}
