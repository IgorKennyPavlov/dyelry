import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, Pressable, View, FlatList } from 'react-native'

import { ProgramSummary } from './program-summary'

import { useImport } from '@/app/impex/use-import'
import { useRootNavigation } from '@/app/use-root-navigation'
import { ActionButton } from '@/shared/components/action-button'
import { ActionIcon } from '@/shared/components/action-icon'
import { SearchField } from '@/shared/components/search-field'
import { programTitles } from '@/shared/programs/program'
import { useProgramsStore } from '@/store/programs-store'

interface IProps {
  picker?: boolean
}

export const ProgramList = ({ picker }: IProps) => {
  const programs = useProgramsStore((s) => s.programs)
  const [recent, setRecent] = useState(true)
  const [query, search] = useState('')
  const { t } = useTranslation()
  const root = useRootNavigation()
  const open = useImport()

  const data = programs
    .filter((p) => [p.title, p.author, ...programTitles(p.steps)].some((v) => v?.toLowerCase().includes(query.trim().toLowerCase())))
    .sort((a, b) => (recent && (b.lastUse ?? 0) - (a.lastUse ?? 0)) || a.title.localeCompare(b.title))

  return (
    <View className="flex-1">
      {!!programs.length && (
        <View className="px-4 py-2">
          <SearchField
            value={query}
            label={t('program.search')}
            placeholder={t('progress.search')}
            onChange={search}
            action={
              <Pressable
                accessibilityRole="button"
                onPress={() => setRecent(!recent)}
                className="min-h-[48px] flex-row items-center gap-1 justify-center rounded-xl bg-action-secondary px-2"
              >
                <ActionIcon name={recent ? 'recentFirst' : 'alphabetical'} size={21} className="!text-content-primary" />
                <Text className="text-base font-semibold text-content-primary">{t(recent ? 'program.recent' : 'program.byName')}</Text>
              </Pressable>
            }
          />
        </View>
      )}

      <FlatList
        data={data}
        contentContainerClassName="gap-3 p-4"
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text className="text-base text-content-primary">{t(programs.length ? 'program.none' : 'program.empty')}</Text>}
        renderItem={({ item: p }) => {
          const params = { programID: p.id }

          const list = () => root.navigate('ProgramSteps', params)

          return (
            <View className="flex-row items-center border border-outline-field rounded-2xl">
              <Pressable
                className="p-3 flex-1 gap-3"
                accessibilityRole="button"
                onPress={() => {
                  if (!picker || p.next === null) return list()

                  root.navigate('ProgramPreview', { ...params, stepID: p.steps[p.next].id })
                }}
              >
                <ProgramSummary program={p} compact />
                <Text className="text-base font-bold text-content-primary">
                  {p.next === null ? t('program.end') : '→ ' + t('program.next') + ' · ' + (p.next + 1) + '. ' + p.steps[p.next].title}
                </Text>
              </Pressable>

              {picker && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('program.all') + ', ' + p.title}
                  onPress={list}
                  className="min-h-[52px] w-14 justify-center items-center"
                >
                  <ActionIcon name="list" size={26} />
                </Pressable>
              )}
            </View>
          )
        }}
      />
      <ActionButton title={t('backup.import')} icon="import" onPress={open} />
    </View>
  )
}
