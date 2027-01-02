import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { ActionIcon } from '@/shared/components/action-icon'
import type { TCollection, TEntry } from '@/store/backup'
import { erasesData } from '@/store/backup'

interface ICollectionRowProps {
  collection: TCollection
  current: TEntry | undefined
  incoming?: TEntry
  checked: boolean
  importing: boolean
  onPress: () => void
}

export const CollectionRow = ({ collection, current, incoming, checked, importing, onPress }: ICollectionRowProps) => {
  const { t } = useTranslation()
  const title = t('backup.' + collection)
  const source = importing ? incoming : current
  const disabled = source?.status !== 'valid'
  const warning = importing && erasesData(incoming, current)
  const summary = (entry?: TEntry) => {
    if (!entry) return t('backup.missing')
    if (entry.status === 'invalid') return t('backup.unreadable')
    if (entry.settings) {
      const { appearance, language, prefillNewSets } = entry.settings
      return [
        t('appearance.' + appearance),
        language === 'ru-RU' ? 'Русский' : 'English',
        t(prefillNewSets ? 'backup.prefillOn' : 'backup.prefillOff'),
        ...(entry.settings.gamification ? [t('game.enable') + ' · ' + t('game.' + (entry.settings.refresh ?? 'manual'))] : []),
      ].join(' · ')
    }
    return String(entry.count)
  }
  const note = collection === 'settings' ? t('backup.shared') : ''
  const values = importing
    ? [
        [t('backup.current'), summary(current)],
        [t('backup.file'), summary(incoming)],
      ]
    : [[title, summary(current)]]
  const reason = source?.status === 'invalid' ? source.reason : ''
  const caution = warning ? t('backup.erase') : ''
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={[
        title,
        note,
        importing ? values.map(([label, value]) => label + ' ' + value).join(', ') : summary(current),
        reason,
        caution,
      ]
        .filter(Boolean)
        .join(', ')}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      className="min-h-[64px] rounded-[14px] bg-surface-menu p-4 gap-2 active:opacity-70"
    >
      <View className="flex-row items-center gap-3">
        <ActionIcon name={checked ? 'checked' : 'unchecked'} size={25} className={checked ? '!text-field-checked' : '!text-icon-affordance'} />
        <Text className="flex-1 text-lg font-bold text-content-primary">{title}</Text>
        {!importing && current?.status === 'valid' && !current.settings && <Text className="text-lg text-content-primary">{summary(current)}</Text>}
      </View>
      {!!note && <Text className="text-base text-content-primary">{note}</Text>}
      {importing ? (
        <View className="flex-row gap-3">
          {values.map(([label, value]) => (
            <View key={label} className="flex-1 gap-1">
              <Text className="text-sm text-icon-affordance">{label}</Text>
              <Text className="text-base font-semibold text-content-primary">{value}</Text>
            </View>
          ))}
        </View>
      ) : (
        current?.status === 'valid' && current.settings && <Text className="text-base text-content-primary">{summary(current)}</Text>
      )}
      {!!reason && (
        <Text className="text-base text-action-danger">
          {t('backup.unreadable')} - {reason}
        </Text>
      )}
      {warning && <Text className="text-base font-medium text-action-danger">{caution}</Text>}
    </Pressable>
  )
}
