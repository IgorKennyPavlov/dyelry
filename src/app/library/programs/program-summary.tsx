import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { estimateDays } from '@/shared/programs/format'
import type { TProgram } from '@/shared/programs/program'

interface IProps {
  program: TProgram
  compact?: boolean
  hideTitle?: boolean
}

export const ProgramSummary = ({ program: p, compact, hideTitle }: IProps) => {
  const { t } = useTranslation()
  const days = estimateDays(p.steps)

  const details = [
    [p.author, p.revision && t('program.fields.revision') + ' ' + p.revision].filter(Boolean).join(' · '),
    ...(!compact ? [p.description, p.comment, p.source, p.license] : []),
  ].filter(Boolean)

  return (
    <View className="gap-1">
      {!hideTitle && (
        <Text accessibilityRole="header" className="text-xl font-bold text-content-primary">
          {p.title}
        </Text>
      )}
      {!!details.length && <Text className="text-base text-content-primary">{details.join(compact ? ' · ' : '\n')}</Text>}

      <Text className="text-base text-content-primary">
        {[
          t('program.workouts', { n: p.steps.length }),
          !compact && t('program.exercises', { n: p.steps.reduce((total, s) => total + s.exercises.length, 0) }),
          days !== undefined && t('program.days', { n: days }),
        ]
          .filter(Boolean)
          .join(' · ')}
      </Text>
    </View>
  )
}
