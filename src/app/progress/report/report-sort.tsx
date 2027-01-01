import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Modal, Pressable, ScrollView, Text, View } from 'react-native'

import type { TSort } from './rank-results'

import { ActionIcon } from '@/shared/components/action-icon'

interface IReportSortProps {
  sort: TSort
  setSort: (value: TSort) => void
}

const icons = {
  most: 'descending',
  least: 'ascending',
  name: 'alphabetical',
} as const

export const ReportSort = ({ sort, setSort }: IReportSortProps) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('progress.sort') + ', ' + t('progress.' + sort)}
        accessibilityState={{ expanded: open }}
        onPress={() => {
          Keyboard.dismiss()
          setOpen(true)
        }}
        className="min-h-[48px] w-[48px] items-center justify-center rounded-xl bg-action-secondary active:opacity-70"
      >
        <ActionIcon name={icons[sort]} size={26} className={sort === 'most' ? '!text-content-primary' : '!text-tab-active'} />
      </Pressable>
      {open && (
        <Modal transparent onRequestClose={close}>
          <View className="flex-1 items-center justify-center bg-black/50 px-4 py-12">
            <Pressable className="absolute inset-0" accessible={false} importantForAccessibility="no" onPress={close} />
            <ScrollView
              accessibilityViewIsModal
              onAccessibilityEscape={close}
              className="w-full max-w-sm grow-0 rounded-[14px] bg-surface-app"
              contentContainerClassName="p-4 gap-2"
            >
              <View className="flex-row items-center">
                <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-content-primary">
                  {t('progress.sort')}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('action.cancel')}
                  className="min-h-[48px] w-[48px] items-center justify-center active:opacity-70"
                  onPress={close}
                >
                  <ActionIcon name="close" size={24} className="!text-icon-affordance" />
                </Pressable>
              </View>
              {(['most', 'least', 'name'] as const).map((key) => {
                const chosen = key === sort
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityLabel={t('progress.' + key)}
                    accessibilityState={{ selected: chosen }}
                    onPress={() => {
                      setSort(key)
                      close()
                    }}
                    className={`min-h-[48px] flex-row items-center gap-3 rounded-xl px-3 py-2 active:opacity-70 ${chosen ? 'bg-action-primary' : 'bg-surface-menu'}`}
                  >
                    <ActionIcon name={icons[key]} size={24} className={chosen ? '!text-action-ink' : '!text-content-primary'} />
                    <Text className={`shrink text-lg ${chosen ? 'text-action-ink' : 'text-content-primary'}`}>{t('progress.' + key)}</Text>
                  </Pressable>
                )
              })}
            </ScrollView>
          </View>
        </Modal>
      )}
    </>
  )
}
