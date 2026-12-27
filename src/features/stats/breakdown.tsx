import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { matches } from './report'
import { ReportSearch } from './report-search'
import { StatsListItem } from './stats-list-item'
import type { IMovement, IWeeklyMuscleStats } from './weekly-stats'

import { ActionButton } from '@/components/action-button'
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
  const edit = (exerciseTitle: string) => (
    <ActionButton
      rounded
      tone="secondary"
      title={t('progress.edit') + ' - ' + exerciseTitle}
      onPress={() => router.push({ pathname: '/stats/[exerciseTitle]', params: { exerciseTitle } })}
    />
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
        <>
          <Text className="text-base text-content-primary">
            {[...selected.shares].map(([key, value]) => t(MusclesReadable.get(key) ?? '') + ' ' + (value === null ? '--' : value + '%')).join(', ') ||
              t('progress.unknown')}
          </Text>
          {edit(selected.name)}
        </>
      )}
      <Text accessibilityRole="header" className="text-lg font-bold text-content-primary">
        {label}
      </Text>
      {(parts.length > 10 || !!query) && <ReportSearch label={t('progress.search') + ' - ' + label} value={query} onChange={onChange} />}
      {!visible.length && <Text className="text-content-primary">{t('progress.none')}</Text>}
      {visible.map((part) => (
        <View key={part.id} className="gap-2 py-2 border-t border-outline-row">
          <Text className="text-base font-semibold text-content-primary">{part.name}</Text>
          <Text className="text-content-primary">
            {t('list.stats.setCount', { count: part.sets })}
            {'share' in part ? ' · ' + t('progress.share') + ' ' + (part.share === null || part.share === undefined ? '--' : part.share + '%') : ''}
          </Text>
          {'share' in part && edit(part.name)}
        </View>
      ))}
    </View>
  )
}
