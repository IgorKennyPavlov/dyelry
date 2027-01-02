import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Text, View } from 'react-native'

import { byDay } from './comparison'
import { useGame } from './game-provider'
import { MedalCard } from './medal-card'
import { MedalImage } from './medal-image'
import { identity } from './medals'
import { RefreshControl } from './refresh-control'
import { SetEvidence } from './set-evidence'
import { matches } from '../report/rank-results'

import { medalsReport } from '@/app/progress/sharing/game-reports'
import { ShareButton } from '@/app/progress/sharing/share-button'
import { useScreenTitle } from '@/app/use-screen-title'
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
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        keyExtractor={identity}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="p-3 gap-3"
        className="bg-surface-app"
        ListHeaderComponent={
          <View className="gap-2">
            <RefreshControl />
            <Text className="text-content-primary">{t('game.recent')}</Text>
            <SearchField
              value={query}
              onChange={setQuery}
              label={t('progress.search')}
              action={snapshot && <ShareButton compact select={() => medalsReport(rows, snapshot.checked, t)} />}
            />
          </View>
        }
        ListEmptyComponent={snapshot ? <Text className="text-base text-content-primary">{t('game.noMedals')}</Text> : undefined}
        renderItem={({ item }) => <MedalCard medal={item} onPress={() => setSelected(identity(item))} />}
      />
      {current && (
        <DetailsSheet title={t('game.' + current.kind)} close={close}>
          <MedalImage kind={current.kind} size={152} />
          <Text className="text-base text-center text-content-primary">{t('game.why' + current.kind)}</Text>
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
