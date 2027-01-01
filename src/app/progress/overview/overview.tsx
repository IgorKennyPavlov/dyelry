import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ScrollView, View, Text, Pressable } from 'react-native'

import { headline } from './comparison'
import { sum, evidence, inPeriod } from './evidence'
import { creditsFor, earned, levelFor } from './experience'
import { includesLift, selectedDays } from './focus'
import { useGame } from './game-provider'
import { Highlight } from './highlight'
import { RefreshControl } from './refresh-control'
import { MuscleMap } from '../muscle-map/muscle-map'
import { calendarDay } from '../period/period'
import { useProgress } from '../progress-provider'
import { useProgressNavigation } from '../use-progress-navigation'

import { xpReport } from '@/app/progress/sharing/game-reports'
import { ShareButton } from '@/app/progress/sharing/share-button'
import { ActionButton } from '@/shared/components/action-button'
import { SearchField } from '@/shared/components/search-field'
import { MusclesReadable, type TMuscle } from '@/shared/constants'

interface IOverviewProps {
  header: ReactNode
}

export const Overview = ({ header }: IOverviewProps) => {
  const { t, i18n } = useTranslation()
  const nav = useProgressNavigation()
  const { snapshot, verified } = useGame()
  const { range, periodSessions, exerciseData } = useProgress()
  const [focus, setFocus] = useState<TMuscle>()
  const [query, setQuery] = useState('')
  const filter = { muscle: focus, query }
  const change = useMemo(() => {
    const lifts = periodSessions.flatMap((s) => evidence(s, exerciseData))
    return headline(lifts.filter((lift) => includesLift(lift, { muscle: focus, query })))
  }, [periodSessions, exerciseData, focus, query])

  const lifetime = earned(snapshot?.days ?? [])
  const level = levelFor(lifetime)
  const days = snapshot?.days.filter((d) => inPeriod(d.day, range)) ?? []
  const checked = snapshot && (!range || calendarDay(range.from) <= snapshot.checked)
  const parts = creditsFor(selectedDays(days, filter))
  const xp = (n: number) => Math.round(n).toLocaleString(i18n.language) + ' XP'
  const map = new Map(parts.flatMap(({ muscle, value }) => (muscle === 'unassigned' ? [] : [[muscle as TMuscle, value] as const])))
  const choose = (id: TMuscle) => setFocus(id === focus ? undefined : id)

  return (
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerClassName="p-3 gap-3">
      {header}
      {snapshot && (
        <View className="rounded-2xl gap-3 p-4 bg-surface-menu">
          <Text className="text-xl font-bold text-content-primary">
            {t('game.level')} {level.level} · {xp(lifetime)}
          </Text>
          <View
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, now: Math.round(level.progress), max: level.cost }}
            accessibilityLabel={t('game.level')}
            className="h-3 bg-surface-app overflow-hidden rounded-full"
          >
            <View className="h-full bg-action-primary rounded-full" style={{ width: ((level.progress / level.cost) * 100 + '%') as `${number}%` }} />
          </View>
          <Text className="text-content-primary">{t('game.remaining', { value: xp(level.remaining) })}</Text>
          <Text className="text-lg font-semibold text-content-primary">
            {t('game.period')} · {checked ? xp(sum(parts.map((p) => p.value))) : t('game.unchecked')}
          </Text>
          {range && calendarDay(range.until) - 1 > snapshot.checked && <Text className="text-content-primary">{t('game.partial')}</Text>}
        </View>
      )}
      <RefreshControl />
      <View className="flex-row gap-2">
        <ActionButton rounded fillRow tone="secondary" icon="hall" title={t('game.hall')} onPress={() => nav.push('Hall', { focus, query })} />
        <ActionButton rounded fillRow tone="secondary" icon="medal" title={t('game.medals')} onPress={() => nav.push('Medals')} />
      </View>
      <SearchField value={query} onChange={setQuery} label={t('game.filter')} placeholder={t('game.filter')} />
      {focus && <ActionButton rounded tone="secondary" icon="close" title={t(MusclesReadable.get(focus)!)} onPress={() => setFocus(undefined)} />}
      {checked && !parts.length && <Text className="text-content-primary">{t('progress.none')}</Text>}
      {change && <Highlight change={change} />}
      {checked && <MuscleMap results={map} metric="xp" selection={focus} open={choose} />}
      {verified && checked ? (
        <ShareButton select={() => xpReport(verified, range, change, t, filter)} />
      ) : (
        snapshot && <Text className="text-content-primary">{t('game.recheck')}</Text>
      )}
      {parts.map(({ muscle, value }) => {
        const name = MusclesReadable.get(muscle as TMuscle)
        return (
          <Pressable
            key={muscle}
            accessibilityRole={name ? 'button' : 'text'}
            disabled={!name}
            className="min-h-[48px] flex-row items-center justify-between gap-2 border-b border-outline-row"
            onPress={() => nav.push('MuscleDetail', { muscle: muscle as TMuscle })}
          >
            <Text className="flex-1 text-base text-content-primary">{t(name ?? 'game.unassigned')}</Text>
            <Text className="text-base font-bold text-content-primary">{xp(value)}</Text>
          </Pressable>
        )
      })}
      {!periodSessions.length && <Text className="text-content-primary">{t('progress.empty')}</Text>}
      <Text className="text-content-primary">{t('game.rules')}</Text>
    </ScrollView>
  )
}
