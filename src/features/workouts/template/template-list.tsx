import { router } from 'expo-router'
import { useMemo, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, FlatList, type ListRenderItemInfo, Animated, Dimensions } from 'react-native'

import { SessionListItem } from '../session-list-item'

import { ActionButton } from '@/components/action-button'
import { useHorizontalSwipeAnimation, useSwipe } from '@/global/hooks/use-swipe'
import { listItemClasses } from '@/global/styles/list-item-common-styles'
import type { ISessionProps } from '@/global/types'
import { TEMPLATES } from '@/store/keys'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

const PAGE_SIZE = 10

export const TemplateList = () => {
  const { t } = useTranslation()
  const { [TEMPLATES]: templates } = useTemplatesStore()
  const [startIdx, setStartIdx] = useState(0)

  const page = useMemo(() => templates.slice(startIdx, startIdx + PAGE_SIZE), [templates, startIdx])

  const changePage = (direction: number) => {
    const newIdx = startIdx + PAGE_SIZE * direction
    setStartIdx(Math.max(Math.min(newIdx, templates.length), 0))
  }

  const { animateSwipe, animatedXPos } = useHorizontalSwipeAnimation()
  const screenWidth = Dimensions.get('window').width

  const { onTouchStart, onTouchEnd } = useSwipe(
    () => animateSwipe(-screenWidth, screenWidth, () => changePage(1)),
    () => animateSwipe(screenWidth, -screenWidth, () => changePage(-1)),
  )

  const addTemplate = useCallback(() => {
    router.push({ pathname: `/template/editor` })
  }, [])

  return (
    <>
      <Animated.View className="grow" style={{ transform: [{ translateX: animatedXPos }] }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {page?.length ? (
          <View className="pb-[116px]">
            <View className={listItemClasses.header}>
              <Text className="text-content-primary w-[75%]">{t('list.template.tag').toUpperCase()}</Text>
            </View>

            <FlatList data={page} renderItem={(props: ListRenderItemInfo<ISessionProps>) => <SessionListItem isTemplate {...props} />} />
          </View>
        ) : (
          <View className="h-[200px] justify-center items-center">
            <Text className="text-content-primary">{t('list.template.empty.title')}</Text>
          </View>
        )}
      </Animated.View>

      <View className="absolute bottom-0 w-full">
        <ActionButton title={t('action.addTemplate')} onPress={addTemplate} />
      </View>
    </>
  )
}
