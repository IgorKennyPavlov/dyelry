import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { useRootNavigation } from '@/app/use-root-navigation'
import { attemptAsync } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { DestructiveDialog } from '@/shared/components/destructive-dialog'
import { DetailsSheet } from '@/shared/components/details-sheet'
import type { TProgram } from '@/shared/programs/program'
import { shareProgram } from '@/store/file-system'
import { useProgramsStore } from '@/store/programs-store'
import { getActiveProfileId, useUsersStore } from '@/store/users-store'

interface IProps {
  program: TProgram
  close: () => void
}
export const ProgramMenu = ({ program: p, close }: IProps) => {
  const { t } = useTranslation()
  const id = useUsersStore(getActiveProfileId)
  const root = useRootNavigation()
  const update = useProgramsStore((s) => s.update)
  const [confirm, setConfirm] = useState<'remove' | 'clear'>()
  if (!id) return null
  const share = async () => {
    close()
    const result = await attemptAsync(() => shareProgram(id, p))
    if (!result.ok) Alert.alert(t('program.cannotShare'), t('backup.programWarning'))
  }
  if (confirm)
    return (
      <DestructiveDialog
        icon={confirm === 'remove' ? 'trash-outline' : 'square-outline'}
        title={p.title}
        message={t(confirm === 'remove' ? 'program.survive' : 'program.clearHelp')}
        action={t('program.' + confirm)}
        onCancel={close}
        onConfirm={() => {
          close()
          if (confirm === 'remove') {
            if (update(p) === 'success') root.goBack()
          } else update(p, { ...p, steps: p.steps.map((s) => ({ ...s, taken: false })) })
        }}
      />
    )
  return (
    <DetailsSheet title={p.title} close={close}>
      <ActionButton
        tone="secondary"
        rounded
        title={t('program.edit')}
        icon="edit"
        onPress={() => {
          close()
          root.navigate('EditProgram', { programID: p.id })
        }}
      />
      <ActionButton tone="secondary" rounded title={t('program.share')} icon="share-outline" onPress={share} />
      <ActionButton
        tone="secondary"
        rounded
        icon="play-skip-back-outline"
        title={t('program.reset')}
        onPress={() => {
          close()
          update(p, { ...p, next: 0 })
        }}
      />
      <ActionButton tone="secondary" rounded icon="square-outline" title={t('program.clear')} onPress={() => setConfirm('clear')} />
      <ActionButton tone="danger" rounded title={t('program.remove')} icon="trash-outline" onPress={() => setConfirm('remove')} />
    </DetailsSheet>
  )
}
