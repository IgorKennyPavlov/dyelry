import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { TDocument } from './report'

import { ActionButton } from '@/shared/components/action-button'
import { MusclesReadable, type TMuscle } from '@/shared/constants'

interface IInputProps {
  report: TDocument
  json: boolean
}

export const InputSummary = ({ report, json }: IInputProps) => {
  const { t, i18n } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const { inputs, xpRules } = report
  const weights = Array.from(new Set(inputs.flatMap((s) => (s.bodyweight && typeof s.effectiveKg === 'number' ? [s.effectiveKg] : [])))).sort(
    (a, b) => a - b,
  )
  const kg = weights.length > 3 ? [weights[0], weights.at(-1)!] : weights
  const name = (id: string) => t(MusclesReadable.get(id as TMuscle) ?? 'game.unassigned')
  const assignments = expanded && xpRules ? Array.from(new Map(inputs.map((s) => [s.movement, s.assignments]))) : []

  return (
    <>
      {Array.isArray(report.period) && <Text className="text-content-primary">{report.period.join(' - ')}</Text>}
      {!!weights.length && (
        <Text className="font-semibold text-content-primary">
          {t('game.weights')} · {kg.map((n) => n.toLocaleString(i18n.language, { maximumFractionDigits: 6 })).join(weights.length > 3 ? ' - ' : ', ')}{' '}
          {t('game.kg')}
        </Text>
      )}
      {json && (
        <View className="gap-2">
          <Text className="text-base text-content-primary">{t('game.contents', { count: report.rows.length, sets: inputs.length })}</Text>
          <Text className="text-content-primary">{t('game.fields')}</Text>
          {report.level !== undefined && <Text className="text-content-primary">{t('game.lifetime')}</Text>}
          {xpRules && (
            <>
              <Text className="text-content-primary">
                {t('game.coefficients')} · {name('Calves')} × {xpRules.calfRate} · {t('game.otherMuscles')} × 1
              </Text>
              <ActionButton
                rounded
                tone="secondary"
                icon={expanded ? 'close' : 'json'}
                title={t('game.assignments')}
                onPress={() => setExpanded(!expanded)}
              />
              {assignments.map(([title, shares]) => (
                <Text key={title} className="text-content-primary">
                  {title} ·{' '}
                  {Object.entries(shares ?? {})
                    .filter(([, v]) => v && v > 0)
                    .map(([id, v]) => name(id) + ' ' + v + '%')
                    .join(', ') || t('game.unassigned')}
                </Text>
              ))}
            </>
          )}
        </View>
      )}
    </>
  )
}
