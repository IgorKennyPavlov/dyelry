import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View, TextInput, Pressable, Text } from 'react-native'

import { ActionButton } from '@/components/action-button'
import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { MusclesReadable, type TMuscle } from '@/global/constants'
import { formClasses } from '@/global/styles/form-common-styles'

interface IMusclePickerProps {
  assigned: TMuscle[]
  onSelect: (key: TMuscle) => void
}

export const MusclePicker = ({ assigned, onSelect }: IMusclePickerProps) => {
  const { t } = useTranslation()
  const { appearance } = useAppAppearance()
  const [query, setQuery] = useState<string | null>(null)
  const available = Array.from(MusclesReadable).filter(([key]) => !assigned.includes(key))
  if (!available.length) return null
  if (query === null) return <ActionButton rounded tone="secondary" title={t('action.addMuscleGroup')} onPress={() => setQuery('')} />
  const matches = available.filter(([, label]) => t(label).toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <View className="gap-2">
      <Text className={formClasses.label}>{t('library.search')}</Text>
      <TextInput
        autoFocus
        keyboardAppearance={appearance}
        accessibilityLabel={t('library.search')}
        value={query}
        onChangeText={setQuery}
        className={`${formClasses.field} text-lg text-content-primary`}
      />
      <ActionButton rounded tone="secondary" title={t('action.cancel')} onPress={() => setQuery(null)} />
      {!matches.length && <Text className="text-base text-content-primary">{t('library.none')}</Text>}
      {matches.map(([key, label]) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          className="min-h-[48px] justify-center rounded-[14px] px-3 py-2 bg-surface-autocomplete active:opacity-70"
          onPress={() => {
            onSelect(key)
            setQuery(null)
          }}
        >
          <Text className="text-lg text-content-primary">+ {t(label)}</Text>
        </Pressable>
      ))}
    </View>
  )
}
