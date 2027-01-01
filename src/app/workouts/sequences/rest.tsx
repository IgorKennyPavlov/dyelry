import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Text } from 'react-native'

import { currentRest } from './follow'

import { formatElapsed } from '@/app/sessions/set-timer/timer-state'
import { listedSets } from '@/shared/sequences'
import { useSessionsStore } from '@/store/sessions-store'

interface IProps {
  sessionID: string
}

export const Rest = ({ sessionID }: IProps) => {
  const { t } = useTranslation()
  const rest = useSessionsStore((s) => {
    const latest = currentRest(s.sessions)
    const session = s.sessions.find((item) => item.id === sessionID)

    return latest && session && listedSets(session).some((r) => r.set === latest) ? latest : undefined
  })

  const [now, tick] = useState(Date.now)

  useEffect(() => {
    if (!rest) return

    const timer = setInterval(() => tick(Date.now()), 1000)

    return () => clearInterval(timer)
  }, [rest])
  if (!rest?.end) return null

  const target = rest.prescription?.restAfter

  return (
    <Text className="text-xl tabular-nums text-timer-rest">
      {t('workout.rest')} {formatElapsed(Math.max(0, Math.floor((now - rest.end.valueOf()) / 1000)))}
      {target !== undefined ? ' / ' + formatElapsed(target) : ''}
    </Text>
  )
}
