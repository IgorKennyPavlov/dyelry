import AntIcon from '@expo/vector-icons/AntDesign'
import { router } from 'expo-router'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, View, type ListRenderItemInfo, Text, Pressable, Animated, Dimensions } from 'react-native'

import { SessionListItem } from '../session-list-item'

import { ActionButton } from '@/components/action-button'
import { DatePicker } from '@/components/forms/date-picker'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { useSelectedWeek } from '@/global/hooks/use-selected-week'
import { useHorizontalSwipeAnimation, useSwipe } from '@/global/hooks/use-swipe'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { ISessionProps } from '@/global/types'
import { SESSIONS } from '@/store/keys'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'

export const SessionList = () => {
  const { colors } = useAppAppearance()
  const { t } = useTranslation()
  const { [SESSIONS]: sessions } = useSessionsStore()
  const { week, targetDate, shiftWeek, selectDate } = useSelectedWeek(sessions)
  const { monday, sunday, weekSessions } = week

  const { animateSwipe, animatedXPos } = useHorizontalSwipeAnimation()
  const screenWidth = Dimensions.get('window').width

  const { onTouchStart, onTouchEnd } = useSwipe(
    () => animateSwipe(-screenWidth, screenWidth, () => shiftWeek(1)),
    () => animateSwipe(screenWidth, -screenWidth, () => shiftWeek(-1)),
  )

  const addSession = useCallback(() => {
    router.push(`/session/editor`)
  }, [])

  const targetWeek = useMemo(() => {
    const o: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit' }
    const mondayString = monday.toLocaleDateString('ru-RU', o)
    const sundayString = sunday.toLocaleDateString('ru-RU', o)
    return `(${mondayString} - ${sundayString})`
  }, [monday, sunday])

  return (
    <>
      <Animated.View className="grow" style={{ transform: [{ translateX: animatedXPos }] }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {weekSessions?.length ? (
          <View className="pb-[140px]">
            <View className={listItemClasses.header}>
              <Text className="text-content-primary w-[25%]">{t('list.session.date').toUpperCase()}</Text>
              <Text className="text-content-primary w-[45%]">{t('list.session.tag').toUpperCase()}</Text>
              <Text className="text-content-primary w-[20%]">{t('list.session.duration').toUpperCase()}</Text>
            </View>

            <FlatList data={weekSessions} renderItem={(props: ListRenderItemInfo<ISessionProps>) => <SessionListItem {...props} />} />
          </View>
        ) : (
          <View className="h-[200px] justify-center items-center">
            <Text className="text-content-primary">{t('list.session.empty.title')}</Text>
          </View>
        )}
      </Animated.View>

      <View className="absolute bottom-0 w-full gap-2">
        <View className="flex-row justify-between items-end px-2">
          <Pressable className="justify-center h-11" onPress={() => shiftWeek(-1)}>
            <AntIcon size={32} name="left-circle" color={colors.icon.indicator} />
          </Pressable>
          <DatePicker
            className="flex-1 px-3"
            name="targetDate"
            label={`${t('label.targetDate')} ${targetWeek}`}
            value={targetDate}
            onChange={selectDate}
          />
          <Pressable className="justify-center h-11" onPress={() => shiftWeek(1)}>
            <AntIcon size={32} name="right-circle" color={colors.icon.indicator} />
          </Pressable>
        </View>
        <ActionButton title={t('action.addSession')} onPress={addSession} />
      </View>
    </>
  )
}
