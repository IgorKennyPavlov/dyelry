import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View, Pressable, useWindowDimensions } from 'react-native'

import type { TSort } from './report'

interface IReportSortProps {
  sort: TSort
  setSort: (value: TSort) => void
}

export const ReportSort = ({ sort, setSort }: IReportSortProps) => {
  const { t } = useTranslation()
  const { width, fontScale } = useWindowDimensions()
  const compact = width / fontScale < 430
  const [showSort, setShowSort] = useState(false)
  const option = (key: string, chosen: boolean, press: () => void) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={t('progress.' + key)}
      accessibilityState={{ selected: chosen }}
      onPress={press}
      className={`min-h-[48px] grow shrink justify-center rounded-[14px] p-2 active:opacity-70 ${chosen ? 'bg-action-primary' : 'bg-surface-menu'}`}
    >
      <Text className={`text-center font-semibold ${chosen ? 'text-action-ink' : 'text-content-primary'}`}>{t('progress.' + key)}</Text>
    </Pressable>
  )
  return (
    <>
      {compact && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('progress.sort') + ', ' + t('progress.' + sort)}
          accessibilityState={{ expanded: showSort }}
          onPress={() => setShowSort(!showSort)}
          className="min-h-[48px] flex-row items-center justify-center gap-2 rounded-[14px] bg-surface-menu p-2 active:opacity-70"
        >
          <Text className="shrink text-center font-semibold text-content-primary">{t('progress.' + sort)}</Text>
          <Ionicons name={showSort ? 'chevron-up' : 'chevron-down'} size={20} className="!text-icon-affordance" />
        </Pressable>
      )}
      {(!compact || showSort) && (
        <View className="flex-row flex-wrap gap-1">
          {(['most', 'least', 'name'] as const).map((key) =>
            option(key, key === sort, () => {
              setSort(key)
              setShowSort(false)
            }),
          )}
        </View>
      )}
    </>
  )
}
