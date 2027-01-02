import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text } from 'react-native'

import { Preview } from './preview'
import type { ISelection } from './report'
import { useGame } from '../overview/game-provider'
import { useProgress } from '../progress-provider'

import { ActionIcon } from '@/shared/components/action-icon'
import { useAppSettings } from '@/store/app-settings'
import { useUsersStore, getActiveProfileId } from '@/store/users-store'

interface IShareProps {
  select: () => ISelection
  label?: string
  compact?: boolean
}

const useScope = () => {
  const { sessions, exerciseData, period, metric } = useProgress()
  const { snapshot } = useGame()
  const owner = useUsersStore(getActiveProfileId)
  const settings = useAppSettings((s) => s.settings)
  return { sessions, exerciseData, period, metric, owner, settings, snapshot }
}

interface IFrozen {
  report: ISelection
  scope: ReturnType<typeof useScope>
}

export const ShareButton = ({ select, label, compact }: IShareProps) => {
  const { t } = useTranslation()
  const [frozen, setFrozen] = useState<IFrozen>()
  const scope = useScope()
  const current = frozen && Object.entries(scope).every(([k, v]) => frozen.scope[k as keyof typeof scope] === v)
  const close = () => setFrozen(undefined)
  if (frozen && !current) close()

  return (
    <>
      <Pressable
        accessibilityRole="button"
        className={`flex-row min-h-[48px] gap-2 items-center justify-center rounded-xl bg-surface-menu px-3 ${compact ? 'w-[48px]' : ''}`}
        onPress={() => setFrozen({ report: select(), scope })}
        accessibilityLabel={label ?? t('game.share')}
      >
        <ActionIcon name="share" size={21} />
        {!compact && <Text className="text-base shrink font-semibold text-content-primary">{label ?? t('game.share')}</Text>}
      </Pressable>
      {current && scope.owner && <Preview owner={scope.owner} selection={frozen.report} close={close} />}
    </>
  )
}
