import Ionicons from '@expo/vector-icons/Ionicons'
import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, View, Text, Pressable, Modal, ScrollView, type FlatListProps } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { countLibraryFilters, type ILibraryOptions } from './catalog'

import { ActionButton } from '@/shared/components/action-button'
import { SearchField } from '@/shared/components/search-field'
import { MusclesReadable, TrackingModes } from '@/shared/constants'

interface ILibraryListProps<T> extends Pick<FlatListProps<T>, 'renderItem' | 'keyExtractor'> {
  section: 'templates' | 'exercises'
  select: (options: ILibraryOptions) => T[]
}

export const LibraryList = <T,>({ section, select, renderItem, keyExtractor }: ILibraryListProps<T>) => {
  const { t } = useTranslation()
  const list = useRef<FlatList<T>>(null)
  const [options, setOptions] = useState<ILibraryOptions>({ query: '' })
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const rows = select(options)
  const templates = section === 'templates'
  const update = (changes: Partial<ILibraryOptions>) => {
    list.current?.scrollToOffset({ offset: 0, animated: false })
    setOptions({ ...options, ...changes })
  }
  const clear = () => {
    setSearch('')
    setOptions({ query: '' })
    list.current?.scrollToOffset({ offset: 0, animated: false })
  }
  const close = () => {
    setSearch('')
    setOpen(false)
  }
  const choice = (title: string, selected: boolean, onPress: () => void) => (
    <Pressable
      key={title}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`min-h-[48px] min-w-[48px] max-w-full justify-center rounded-xl px-3 ${selected ? 'bg-action-primary' : 'bg-action-secondary'}`}
    >
      <Text className={`text-base font-semibold ${selected ? 'text-action-ink' : 'text-content-primary'}`}>{title}</Text>
    </Pressable>
  )
  const group = 'flex-row flex-wrap gap-2'
  const filterCount = countLibraryFilters(options)
  const filterLabel = [
    t('library.filters'),
    filterCount > 0 && t('library.activeFilters', { count: filterCount }),
    options.sort && t(`library.${options.sort}`),
  ]
    .filter(Boolean)
    .join(', ')
  return (
    <>
      <View className="mx-4 mt-2 mb-1">
        <SearchField
          label={t(`library.${section}`)}
          placeholder={t(`library.${section}Placeholder`)}
          hint={`${t('library.results')} ${rows.length}`}
          value={options.query}
          onChange={(query) => update({ query })}
          action={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={filterLabel}
              className="min-h-[48px] w-[48px] items-center justify-center rounded-xl bg-action-secondary active:opacity-70"
              onPress={() => setOpen(true)}
            >
              <Ionicons name="options-outline" size={24} className={options.sort ? '!text-tab-active' : '!text-content-primary'} />
              {filterCount > 0 && (
                <View className="absolute -right-1 -top-1 h-[20px] w-[20px] items-center justify-center rounded-full bg-action-primary">
                  <Text maxFontSizeMultiplier={1.2} className="text-xs font-bold text-action-ink">
                    {filterCount}
                  </Text>
                </View>
              )}
            </Pressable>
          }
        />
      </View>
      <FlatList
        ref={list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        data={rows}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={
          <Text className="p-5 text-center text-content-primary">
            {filterCount > 0 || options.query ? t('library.none') : templates ? t('list.template.empty.title') : t('library.empty')}
          </Text>
        }
      />
      <Modal visible={open} onRequestClose={close}>
        <SafeAreaView className="flex-1 bg-surface-menu">
          <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
            <View className="p-4 gap-4">
              <Text accessibilityRole="header" className="text-xl font-bold text-content-primary">
                {t('library.filters')}
              </Text>
              <View className={group}>
                {choice(t('library.default'), !options.sort, () => update({ sort: undefined }))}
                {choice(t('library.name'), options.sort === 'name', () => update({ sort: 'name' }))}
                {templates
                  ? choice(t('library.sets'), options.sort === 'sets', () => update({ sort: 'sets' }))
                  : choice(t('library.recent'), options.sort === 'recent', () => update({ sort: 'recent' }))}
              </View>
              {!templates && (
                <View className={group}>
                  {Object.values(TrackingModes).map((mode) =>
                    choice(t(mode === TrackingModes.Time ? 'tracking.time' : 'tracking.reps'), options.mode === mode, () =>
                      update({ mode: options.mode === mode ? undefined : mode }),
                    ),
                  )}
                  {(['unilateral', 'bilateral'] as const).map((side) =>
                    choice(t(side === 'unilateral' ? 'label.unilateral' : 'library.bilateral'), options.side === side, () =>
                      update({ side: options.side === side ? undefined : side }),
                    ),
                  )}
                  {choice(t('library.missing'), !!options.missing, () => update({ missing: !options.missing, muscle: undefined }))}
                </View>
              )}
              <SearchField label={t('library.search')} value={search} onChange={setSearch} />
              <View className={group}>
                {Array.from(MusclesReadable, ([key, path]) => {
                  const title = t(path)
                  return title.toLowerCase().includes(search.trim().toLowerCase())
                    ? choice(title, options.muscle === key, () => update({ muscle: options.muscle === key ? undefined : key, missing: false }))
                    : null
                })}
              </View>
            </View>
          </ScrollView>
          <View className="flex-row flex-wrap">
            <ActionButton fillRow tone="secondary" icon="refresh-outline" title={t('library.clear')} onPress={clear} />
            <ActionButton fillRow icon="checkmark" title={t('library.done')} onPress={close} />
          </View>
        </SafeAreaView>
      </Modal>
    </>
  )
}
