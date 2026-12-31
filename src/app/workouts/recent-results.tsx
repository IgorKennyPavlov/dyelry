import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View, Keyboard } from 'react-native'

import { recentSets, copyMetrics, type IHistoryTarget, type ICopiedMetrics } from './recent-sets'

import { DetailsSheet } from '@/shared/components/details-sheet'
import { SidesReadable, FeelsReadable } from '@/shared/constants'
import { useSessionsStore } from '@/store/sessions-store'
interface IRecentResultsProps {
  title: string
  target?: IHistoryTarget
  timed?: boolean
  body?: boolean
  copy?: (metrics: ICopiedMetrics) => void
}
export const RecentResults = ({ title, target, timed = false, body = false, copy }: IRecentResultsProps) => {
  const { t, i18n } = useTranslation()
  const sessions = useSessionsStore((s) => s.sessions)
  const [open, setOpen] = useState(false)
  const rows = useMemo(() => recentSets(sessions, title, target), [sessions, title, target])
  if (!rows.length) return null
  const label = t(copy ? 'recent.copy' : 'recent.view')
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => {
          Keyboard.dismiss()
          setOpen(true)
        }}
        className="flex-row items-center min-h-[48px] gap-2 px-2 active:opacity-60"
      >
        <Ionicons name={copy ? 'copy-outline' : 'time-outline'} size={21} className="!text-icon-indicator" accessible={false} />
        <Text className="flex-1 text-base font-semibold text-content-primary">{label}</Text>
        <Ionicons name="chevron-up" size={18} className="!text-icon-indicator" accessible={false} />
      </Pressable>
      {open && (
        <DetailsSheet title={label} close={() => setOpen(false)}>
          <Text className="text-lg font-semibold text-content-primary">{title}</Text>
          {copy && <Text className="text-base text-content-primary">{t('recent.hint')}</Text>}
          {rows.map(({ id, set, end, duration, number }) => {
            const kg = (value: number) => t('workout.kg', { value })
            const load = set.bodyLoad
            const details = [
              load && kg(load.body) + (load.kind === 'only' ? '' : (load.kind === 'weighted' ? ' + ' : ' - ') + kg(load.amount)),
              typeof set.weight === 'number' && kg(set.weight),
              typeof set.reps === 'number' && t('workout.reps', { value: set.reps }),
              t('units.seconds', { value: Math.round(duration) }),
              set.feels && t(FeelsReadable.get(set.feels)!),
            ]
              .filter(Boolean)
              .join(' · ')
            const when = [end.toLocaleDateString(i18n.language), '#' + number, set.side && t(SidesReadable.get(set.side)!)]
              .filter(Boolean)
              .join(' · ')
            const values = copyMetrics(set, timed, body)
            const content = (
              <View className="gap-1 py-2 border-t border-outline-field">
                <Text className="text-base text-content-primary">{when}</Text>
                <Text className="text-base font-bold text-content-primary">{details}</Text>
              </View>
            )
            if (!copy || !Object.keys(values).length) return <View key={id}>{content}</View>
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityLabel={t('recent.take') + ', ' + when + ', ' + details}
                onPress={() => {
                  copy(values)
                  setOpen(false)
                }}
                className="min-h-[48px] active:opacity-60"
              >
                {content}
              </Pressable>
            )
          })}
        </DetailsSheet>
      )}
    </>
  )
}
