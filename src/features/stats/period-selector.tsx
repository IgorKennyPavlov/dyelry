import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'

import { customRange, getPeriodRange, midnight, shiftRange } from './period'
import type { IRange, TPeriod } from './period'

import { ActionButton } from '@/components/action-button'
import { DatePicker } from '@/components/forms/date-picker'

const formatRange = ({ from, until }: IRange) => {
  const start = from.toLocaleDateString('ru-RU')
  const end = midnight(until, -1).toLocaleDateString('ru-RU')
  return start === end ? start : `${start} - ${end}`
}

interface IPeriodSelectorProps {
  period: TPeriod
  today: Date
  onChange: (value: TPeriod) => void
}

export const PeriodSelector = ({ period, today, onChange }: IPeriodSelectorProps) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [start, setStart] = useState(today)
  const [end, setEnd] = useState(today)
  const range = getPeriodRange(period, today)
  const draft = customRange(start, end, today)
  const close = () => setOpen(false)
  const apply = (value: TPeriod) => {
    onChange(value)
    close()
  }
  const label = typeof period === 'object' ? formatRange(period) : t('list.stats.period.' + period)
  const arrow = (direction: -1 | 1) => {
    const next = range && shiftRange(range, direction)
    const disabled = !next || next.until > midnight(today, 1)
    return (
      <Pressable
        key={direction}
        accessibilityRole="button"
        accessibilityLabel={t(direction === 1 ? 'list.stats.period.next' : 'list.stats.period.previous')}
        disabled={disabled}
        accessibilityState={{ disabled }}
        onPress={() => next && apply(next)}
        className={`w-[48px] min-h-[52px] items-center justify-center rounded-[14px] bg-surface-menu active:opacity-70 ${disabled ? 'opacity-40' : ''}`}
      >
        <Ionicons name={direction === 1 ? 'chevron-forward' : 'chevron-back'} size={24} className="!text-icon-affordance" />
      </Pressable>
    )
  }
  return (
    <View className="flex-row items-center gap-1 mb-3">
      {arrow(-1)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('list.stats.period.title') + ', ' + label}
        className="flex-1 min-h-[52px] flex-row items-center justify-center rounded-[14px] bg-surface-menu px-2 active:opacity-70"
        onPress={() => {
          setStart(range?.from ?? today)
          setEnd(range ? midnight(range.until, -1) : today)
          setOpen(true)
        }}
      >
        <Text className="text-center shrink text-lg font-bold text-content-primary">{label}</Text>
        <Ionicons name="chevron-down" size={20} className="!text-icon-affordance" />
      </Pressable>
      {arrow(1)}
      {open && (
        <Modal transparent onRequestClose={close}>
          <View className="flex-1 justify-center bg-black/50 px-4 py-12">
            <ScrollView
              accessibilityViewIsModal
              onAccessibilityEscape={close}
              className="grow-0 rounded-[14px] bg-surface-app"
              contentContainerClassName="p-4 gap-2"
            >
              <Text className="text-xl font-bold text-content-primary">{t('list.stats.period.title')}</Text>
              {([7, 30, 90, 'all'] as const).map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: value === period }}
                  className={`min-h-[48px] justify-center rounded-xl px-3 active:opacity-70 ${value === period ? 'bg-action-primary' : 'bg-surface-menu'}`}
                  onPress={() => apply(value)}
                >
                  <Text className={`text-lg ${value === period ? 'text-action-ink' : 'text-content-primary'}`}>
                    {t('list.stats.period.' + value)}
                  </Text>
                </Pressable>
              ))}
              <DatePicker
                label={t('list.stats.period.from')}
                value={start}
                onChange={(event, date) => {
                  if (event.type === 'set' && date) setStart(date)
                }}
              />
              <DatePicker
                label={t('list.stats.period.to')}
                value={end}
                onChange={(event, date) => {
                  if (event.type === 'set' && date) setEnd(date)
                }}
              />
              {!draft && (
                <Text accessibilityLiveRegion="polite" className="text-content-primary">
                  {t('list.stats.period.invalid')}
                </Text>
              )}
              <ActionButton rounded title={t('list.stats.period.apply')} disabled={!draft} onPress={() => draft && apply(draft)} />
              <ActionButton rounded tone="secondary" title={t('action.cancel')} onPress={close} />
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  )
}
