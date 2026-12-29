import type { PropsWithChildren } from 'react'
import { ScrollView, View } from 'react-native'

import { PeriodSelector } from '../period/period-selector'

import { useScreenTitle } from '@/app/use-screen-title'
import { useKeyboardOverlap } from '@/shared/hooks/use-keyboard-overlap'

interface IReportDetailProps extends PropsWithChildren {
  title: string
}

export const ReportDetail = ({ title, children }: IReportDetailProps) => {
  useScreenTitle(title)
  const { viewport, overlap, updateInset } = useKeyboardOverlap()
  return (
    <View ref={viewport} collapsable={false} onLayout={updateInset} className="flex-1 bg-surface-app">
      <ScrollView
        style={{ marginBottom: overlap }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerClassName="gap-2 p-3"
      >
        <PeriodSelector />
        {children}
      </ScrollView>
    </View>
  )
}
