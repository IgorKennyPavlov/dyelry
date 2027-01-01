import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, FlatList, Pressable, View } from 'react-native'

import { byDay } from './comparison'
import { dateText } from './evidence'
import { useGame } from './game-provider'
import { identity } from './medals'
import { RefreshControl } from './refresh-control'
import { SetEvidence } from './set-evidence'
import { matches } from '../report/rank-results'

import { medalsReport } from '@/app/progress/sharing/game-reports'
import { ShareButton } from '@/app/progress/sharing/share-button'
import { useScreenTitle } from '@/app/use-screen-title'
import { ActionIcon } from '@/shared/components/action-icon'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { SearchField } from '@/shared/components/search-field'

export const MedalsScreen = () => {
  const { t } = useTranslation()
  useScreenTitle(t('game.medals'))
  const { snapshot, verified } = useGame()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string>()
  const rows = (snapshot?.medals ?? []).filter((row) => matches(row.after[0].movement, query))
  const current = rows.find((row) => identity(row) === selected)
  const close = () => setSelected(undefined)

  return (
    <>
      <FlatList
        data={rows}
        keyExtractor={identity}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="p-3 gap-2"
        className="bg-surface-app"
        ListHeaderComponent={
          <View className="gap-2">
            <RefreshControl />
            <Text className="text-content-primary">{t('game.recent')}</Text>
            {snapshot && <ShareButton select={() => medalsReport(rows, snapshot.checked, t)} />}
            <SearchField value={query} onChange={setQuery} placeholder={t('progress.search')} label={t('progress.search')} />
          </View>
        }
        ListEmptyComponent={snapshot ? <Text className="text-base text-content-primary">{t('game.noMedals')}</Text> : undefined}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelected(identity(item))}
            className="flex-row items-center gap-3 bg-surface-menu p-3 rounded-2xl"
          >
            <ActionIcon name="medal" />
            <View className="flex-1 gap-1">
              <Text className="text-lg font-bold text-content-primary">{t('game.' + item.kind)}</Text>
              <Text className="text-base text-content-primary">
                {item.after[0].movement} · {dateText(item.after[0].day)}
              </Text>
            </View>
          </Pressable>
        )}
      />
      {current && (
        <DetailsSheet title={t('game.' + current.kind)} close={close}>
          <Text className="text-content-primary">{t('game.why' + current.kind)}</Text>
          {snapshot && <ShareButton select={() => medalsReport([current], snapshot.checked, t)} />}
          <SetEvidence sets={current.after} archived={!verified} close={close} />
          <Text className="text-base font-bold text-content-primary">{t('game.previous')}</Text>
          {byDay(current.before).map((group) => (
            <SetEvidence key={group[0].day} sets={group} archived={!verified} close={close} />
          ))}
        </DetailsSheet>
      )}
    </>
  )
}
