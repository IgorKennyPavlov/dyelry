import type { StaticScreenProps } from '@react-navigation/native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, FlatList, Pressable, View } from 'react-native'

import { dateText, evidence, sourceKey } from './evidence'
import { hall, rate, type IAttempt } from './records'
import { SetEvidence } from './set-evidence'
import { PeriodSelector } from '../period/period-selector'
import { useProgress } from '../progress-provider'
import { matches } from '../report/rank-results'

import { hallReport } from '@/app/progress/sharing/game-reports'
import { ShareButton } from '@/app/progress/sharing/share-button'
import { useScreenTitle } from '@/app/use-screen-title'
import { ActionIcon } from '@/shared/components/action-icon'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { SearchField } from '@/shared/components/search-field'
import { SidesReadable, type TMuscle } from '@/shared/constants'

type THallParams = { focus?: TMuscle; query?: string }
const keyOf = (row: IAttempt) => row.kind + sourceKey(row.sets[0])

export const HallScreen = ({ route }: StaticScreenProps<THallParams>) => {
  const { t, i18n } = useTranslation()
  useScreenTitle(t('game.hall'))
  const { focus } = route.params
  const { sessions, exerciseData, range } = useProgress()
  const [query, setQuery] = useState(route.params.query ?? '')
  const [selected, setSelected] = useState<string>()

  const records = useMemo(() => {
    const lifts = sessions.flatMap((session) => evidence(session, exerciseData))
    return hall(focus ? lifts.filter((s) => s.distribution[focus] !== undefined) : lifts, range)
  }, [sessions, exerciseData, focus, range])

  const rows = records.filter((row) => matches(row.sets[0].movement, query))
  const current = rows.find((row) => keyOf(row) === selected)
  const close = () => setSelected(undefined)
  const value = (row: IAttempt) => {
    const unit = row.kind === 'exposure' || row.kind === 'holds' ? 'units.loadExposure' : row.kind === 'single' ? undefined : 'units.repVolume'
    const amount = row.value.toLocaleString(i18n.language, { maximumFractionDigits: 2 })
    return unit ? t(unit, { value: amount }) : amount + ' ' + t('game.kg')
  }

  return (
    <>
      <FlatList
        data={rows}
        keyExtractor={keyOf}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="p-3 gap-2"
        className="bg-surface-app"
        ListHeaderComponent={
          <View className="gap-2">
            <PeriodSelector />
            <Text className="text-base font-semibold text-content-primary">{t(range ? 'game.established' : 'game.standing')}</Text>
            <ShareButton select={() => hallReport(rows, t, range)} />
            <SearchField value={query} onChange={setQuery} placeholder={t('progress.search')} label={t('progress.search')} />
          </View>
        }
        ListEmptyComponent={<Text className="text-base text-content-primary">{t('progress.none')}</Text>}
        renderItem={({ item }) => {
          const first = item.sets[0]
          const side = first.side && t(SidesReadable.get(first.side)!)
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelected(keyOf(item))}
              className="flex-row items-center gap-3 bg-surface-menu p-3 rounded-2xl"
            >
              <ActionIcon name="hall" />
              <View className="flex-1 gap-1">
                <Text className="text-lg font-bold text-content-primary">{[first.movement, side].filter(Boolean).join(' · ')}</Text>
                <Text className="text-base text-content-primary">
                  {t('game.' + item.kind)} · {value(item)}
                </Text>
                <Text className="text-content-primary">
                  {dateText(first.day)} · {t(item.prior ? 'game.record' : 'game.baseline')}
                </Text>
              </View>
            </Pressable>
          )
        }}
      />
      {current && (
        <DetailsSheet title={t('game.' + current.kind) + ' · ' + value(current)} close={close}>
          <ShareButton select={() => hallReport([current], t, range)} />
          <SetEvidence sets={current.sets} close={close} />
          {!!rate(current) && <Text className="text-content-primary">{t('game.rate', { value: rate(current)!.toFixed(1) })}</Text>}
          {current.prior && (
            <>
              <Text className="text-base font-bold text-content-primary">
                {t('game.previous')} · {value(current.prior)}
              </Text>
              <SetEvidence sets={current.prior.sets} close={close} />
            </>
          )}
          {current.ties.length > 0 && <Text className="text-base font-bold text-content-primary">{t('game.ties')}</Text>}
          {current.ties.map((tie) => (
            <SetEvidence key={keyOf(tie)} sets={tie.sets} close={close} />
          ))}
        </DetailsSheet>
      )}
    </>
  )
}
