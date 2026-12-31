import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Text } from 'react-native'

import { currentRest } from './follow'

import { formatElapsed } from '@/app/sessions/set-timer/timer-state'
import { useSessionsStore } from '@/store/sessions-store'
export const Rest = () => {
  const { t } = useTranslation()
  const rest = useSessionsStore((s) => currentRest(s.sessions))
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
