import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { CollectionRow } from './collection-row'

import { useRootNavigation } from '@/app/use-root-navigation'
import { attempt, attemptAsync } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { DestructiveDialog } from '@/shared/components/destructive-dialog'
import { RecoveryDialog } from '@/shared/components/recovery-dialog'
import { restoreWarnings, collections, defaultSelection, erasesData, type TCollection } from '@/store/backup'
import { shareBackup, type IImportPreview } from '@/store/file-system'
import { PROFILE_STORES } from '@/store/keys'
import { captureFailure } from '@/store/recovery'
import { currentEntries, restore } from '@/store/restore'
import { getActiveUsername, useUsersStore } from '@/store/users-store'

interface IBackupSelectionProps {
  id: string
  preview?: IImportPreview
  initial?: TCollection[]
}

export const BackupSelection = ({ id, preview, initial }: IBackupSelectionProps) => {
  const { t, i18n } = useTranslation()
  const { bottom } = useSafeAreaInsets()
  const navigation = useRootNavigation()
  const name = useUsersStore(getActiveUsername)
  const inspect = () => {
    const local = currentEntries(id)
    const issues = preview ? [] : PROFILE_STORES.flatMap((key) => (local[key]?.status === 'invalid' ? (captureFailure(id, key) ?? []) : []))
    return { local, issues }
  }
  const [{ local, issues }, refresh] = useState(inspect)
  const [recovering, setRecovering] = useState(true)
  const [selected, setSelected] = useState(() =>
    preview ? defaultSelection(preview.entries, local) : defaultSelection(local).filter((k) => !initial || initial.includes(k)),
  )
  const [confirming, setConfirming] = useState(false)
  const [sharing, setSharing] = useState(false)
  const toggle = (key: TCollection) => setSelected((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]))
  const send = async () => {
    setSharing(true)
    const result = await attemptAsync(() => shareBackup(id, local, selected))
    setSharing(false)
    if (!result.ok) Alert.alert(t('backup.exportFailed'), String(result.error))
  }
  const confirm = () => {
    setConfirming(false)
    if (!preview) return
    const result = attempt(() => restore(id, preview.entries, selected))
    if (!result.ok) return Alert.alert(t('backup.restoreFailed'), String(result.error))
    navigation.goBack()
    Alert.alert(t('backup.restored'))
  }
  const warnings = preview ? restoreWarnings(preview.entries, local, selected) : []
  const confirmation = () => {
    if (!preview) return ''
    const labels = selected.map((key) => t('backup.' + key) + (erasesData(preview.entries[key], local[key]) ? ' - ' + t('backup.erase') : ''))
    return [
      t('backup.replace', { name, filename: preview.filename }),
      warnings.length > 0 && t('backup.programWarning') + ' ' + warnings.join(', '),
      labels.join('\n'),
      selected.includes('preferences') && t('backup.replaceTargets'),
      selected.includes('settings') && t('backup.shared'),
    ]
      .filter(Boolean)
      .join('\n\n')
  }
  return (
    <View className="flex-1" style={{ paddingBottom: bottom }}>
      <ScrollView contentContainerClassName="gap-3 px-4 py-4">
        <Text className="text-xl font-bold text-content-primary">{name}</Text>
        {preview && (
          <View className="gap-1">
            <Text className="text-base text-content-primary">{preview.filename}</Text>
            <Text className="text-base text-content-primary">
              {t('backup.exported', { date: new Date(preview.exportedAt).toLocaleDateString(i18n.language) })}
            </Text>
          </View>
        )}
        {!!warnings.length && (
          <Text accessibilityRole="alert" className="text-base text-content-primary">
            {t('backup.programWarning')} {warnings.join(', ')}
          </Text>
        )}
        {collections.map((key) => (
          <CollectionRow
            key={key}
            collection={key}
            current={local[key]}
            incoming={preview?.entries[key]}
            importing={!!preview}
            checked={selected.includes(key)}
            onPress={() => toggle(key)}
          />
        ))}
        {issues.length > 0 && (
          <ActionButton rounded tone="secondary" icon="document-outline" title={t('recovery.open')} onPress={() => setRecovering(true)} />
        )}
      </ScrollView>
      {recovering && issues.length > 0 && (
        <RecoveryDialog
          issues={issues}
          onCancel={() => setRecovering(false)}
          onRetry={() => {
            const next = inspect()
            refresh(next)
            setSelected((current) => current.filter((k) => next.local[k]?.status === 'valid'))
          }}
        />
      )}
      <ActionButton
        disabled={sharing || selected.length === 0}
        title={t(preview ? 'backup.importSelected' : 'backup.exportSelected')}
        icon={preview ? 'download-outline' : 'share-outline'}
        onPress={preview ? () => setConfirming(true) : send}
      />
      {confirming && (
        <DestructiveDialog
          icon="download-outline"
          title={t('backup.confirm')}
          message={confirmation()}
          action={t('backup.replaceAction')}
          onCancel={() => setConfirming(false)}
          onConfirm={confirm}
        />
      )}
    </View>
  )
}
