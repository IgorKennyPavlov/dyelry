import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, View, Text, TextInput, Pressable, Modal, ScrollView, type FlatListProps } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import type { ILibraryOptions } from './catalog'

import { ActionButton } from '@/components/action-button'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { MusclesReadable, TrackingModes } from '@/global/constants'

interface ILibraryListProps<T> extends Pick<FlatListProps<T>, 'renderItem' | 'keyExtractor'> {
  section: 'templates' | 'exercises'
  select: (options: ILibraryOptions) => T[]
}

export const LibraryList = <T,>({ section, select, renderItem, keyExtractor }: ILibraryListProps<T>) => {
  const { t } = useTranslation()
  const { colors } = useAppAppearance()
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
  const field = 'min-h-[48px] text-base text-content-primary border border-outline-field rounded-xl px-3'
  const group = 'flex-row flex-wrap gap-2'
  const active = !!(options.muscle || options.mode || options.missing || options.side || options.sort)
  const placeholder = t(`library.${section}`)
  return (
    <>
      <View className="mx-4 mt-2 mb-1 gap-2">
        <TextInput
          placeholderTextColor={colors.content.primary}
          className={field}
          accessibilityLabel={placeholder}
          placeholder={placeholder}
          value={options.query}
          onChangeText={(query) => update({ query })}
        />
        <View className="flex-row flex-wrap items-center gap-x-3 gap-y-2">
          {choice(t('library.filters'), active, () => setOpen(true))}
          <Text accessibilityLiveRegion="polite" className="text-content-primary">
            {t('library.results')} {rows.length}
          </Text>
          {(active || options.query) && (
            <Pressable accessibilityRole="button" className="min-h-[48px] min-w-[48px] max-w-full justify-center px-2" onPress={clear}>
              <Text className="text-content-primary font-bold">{t('library.clear')}</Text>
            </Pressable>
          )}
        </View>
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
            {options.muscle || options.mode || options.missing || options.side || options.query
              ? t('library.none')
              : templates
                ? t('list.template.empty.title')
                : t('library.empty')}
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
              <TextInput
                placeholderTextColor={colors.content.primary}
                className={field}
                accessibilityLabel={t('library.search')}
                placeholder={t('library.search')}
                value={search}
                onChangeText={setSearch}
              />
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
            <ActionButton fillRow tone="secondary" title={t('library.clear')} onPress={clear} />
            <ActionButton fillRow title={t('library.done')} onPress={close} />
          </View>
        </SafeAreaView>
      </Modal>
    </>
  )
}
