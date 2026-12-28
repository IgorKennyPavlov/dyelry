import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { matches } from './report'
import { StatsListItem } from './stats-list-item'
import type { IMovement, IWeeklyMuscleStats } from './weekly-stats'

import { SearchField } from '@/components/search-field'
import { MusclesReadable } from '@/global/constants'

interface IBreakdownProps {
  selected: IMovement | IWeeklyMuscleStats
  movements: IMovement[]
  query: string
  onChange: (value: string) => void
}

export const Breakdown = ({ selected, movements, query, onChange }: IBreakdownProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const showName = 'muscle' in selected
  const exerciseRow = (exerciseTitle: string, details: string) => (
    <Pressable
      key={exerciseTitle}
      accessibilityRole="button"
      accessibilityLabel={`${exerciseTitle}, ${details}`}
      accessibilityHint={t('progress.edit')}
      className={`min-h-[48px] flex-row items-center gap-3 py-2 active:opacity-70 ${showName ? 'border-t border-outline-row' : ''}`}
      onPress={() => router.push({ pathname: '/stats/[exerciseTitle]', params: { exerciseTitle } })}
    >
      <View className="flex-1 gap-1">
        {showName && <Text className="text-base font-semibold text-content-primary">{exerciseTitle}</Text>}
        <Text className="text-base text-content-primary">{details}</Text>
      </View>
      <Ionicons name="pencil-outline" size={20} className="!text-icon-affordance" accessible={false} />
    </Pressable>
  )
  const parts =
    'muscle' in selected
      ? movements.filter((m) => m.shares.has(selected.muscle)).map((m) => ({ ...m, share: m.shares.get(selected.muscle) }))
      : [...selected.sessions.values()]
  const visible = parts.filter((part) => matches(part.name, query))
  const label = t('muscle' in selected ? 'progress.movements' : 'progress.sessions')
  return (
    <View className="gap-2 py-3">
      {'muscle' in selected ? (
        <StatsListItem item={selected} />
      ) : (
        exerciseRow(
          selected.name,
          [...selected.shares].map(([key, value]) => t(MusclesReadable.get(key) ?? '') + ' ' + (value === null ? '--' : value + '%')).join(', ') ||
            t('progress.unknown'),
        )
      )}
      <Text accessibilityRole="header" className="text-lg font-bold text-content-primary">
        {label}
      </Text>
      {(parts.length > 10 || !!query) && (
        <SearchField placeholder={t('progress.search')} label={t('progress.search') + ' - ' + label} value={query} onChange={onChange} />
      )}
      {!visible.length && <Text className="text-content-primary">{t('progress.none')}</Text>}
      {visible.map((part) => {
        const count = t('list.stats.setCount', { count: part.sets })
        if ('share' in part) {
          const share = part.share === null || part.share === undefined ? '--' : part.share + '%'
          return exerciseRow(part.name, `${count} · ${t('progress.share')} ${share}`)
        }
        return (
          <View key={part.id} className="gap-2 py-2 border-t border-outline-row">
            <Text className="text-base font-semibold text-content-primary">{part.name}</Text>
            <Text className="text-content-primary">{count}</Text>
          </View>
        )
      })}
    </View>
  )
}
