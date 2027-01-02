import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Pressable, Text } from 'react-native'

import { ActionButton } from '@/shared/components/action-button'
import { ActionIcon } from '@/shared/components/action-icon'
import { SearchField } from '@/shared/components/search-field'
import { MusclesReadable, type TMuscle } from '@/shared/constants'

interface IMusclePickerProps {
  assigned: TMuscle[]
  onSelect: (key: TMuscle) => void
}

export const MusclePicker = ({ assigned, onSelect }: IMusclePickerProps) => {
  const { t } = useTranslation()
  const [query, setQuery] = useState<string | null>(null)
  const available = Array.from(MusclesReadable).filter(([key]) => !assigned.includes(key))
  if (!available.length) return null
  if (query === null) return <ActionButton rounded icon="add" title={t('action.addMuscleGroup')} onPress={() => setQuery('')} />
  const matches = available.filter(([, label]) => t(label).toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <View className="gap-2">
      <SearchField autoFocus label={t('library.search')} value={query} onChange={setQuery} />
      {!matches.length && <Text className="text-base text-content-primary">{t('library.none')}</Text>}
      {matches.map(([key, label]) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={'+ ' + t(label)}
          className="min-h-[48px] flex-row gap-2 items-center rounded-[14px] px-3 py-2 bg-surface-autocomplete active:opacity-70"
          onPress={() => {
            onSelect(key)
            setQuery(null)
          }}
        >
          <ActionIcon name="add" size={21} className="!text-content-primary" />
          <Text className="shrink text-lg text-content-primary">{t(label)}</Text>
        </Pressable>
      ))}
      <ActionButton rounded tone="secondary" icon="close" title={t('action.cancel')} onPress={() => setQuery(null)} />
    </View>
  )
}
