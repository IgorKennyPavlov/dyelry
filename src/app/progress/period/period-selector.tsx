import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'

import { customRange, getPeriodRange, midnight, shiftRange } from './period'
import type { IRange, TPeriod } from './period'

import { ActionButton } from '@/shared/components/action-button'
import { DatePicker } from '@/shared/components/forms/date-picker'
import { PeriodNavigator } from '@/shared/components/period-navigator'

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
  const previous = range && shiftRange(range, -1)
  const next = range && shiftRange(range, 1)
  return (
    <View className="mb-3">
      <PeriodNavigator
        label={label}
        accessibilityLabel={t('list.stats.period.title') + ', ' + label}
        previousLabel={t('list.stats.period.previous')}
        nextLabel={t('list.stats.period.next')}
        onPrevious={previous ? () => apply(previous) : undefined}
        onNext={next && next.until <= midnight(today, 1) ? () => apply(next) : undefined}
        onSelect={() => {
          setStart(range?.from ?? today)
          setEnd(range ? midnight(range.until, -1) : today)
          setOpen(true)
        }}
      />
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
