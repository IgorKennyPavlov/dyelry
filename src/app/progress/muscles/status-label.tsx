import { useTranslation } from 'react-i18next'
import { Text } from 'react-native'

import { symbols, type TStatus } from './target-comparison'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'

interface ILabelProps {
  status: TStatus
  prefix?: string
}

export const StatusLabel = ({ status, prefix }: ILabelProps) => {
  const { colors } = useAppAppearance()
  const { t } = useTranslation()
  const label = t('progress.' + status)
  return (
    <Text className="text-content-primary font-medium" accessibilityLabel={[prefix, label].filter(Boolean).join(', ')}>
      {prefix}
      {prefix && ' '}
      <Text style={{ color: status === 'unavailable' ? colors.content.primary : colors.comparison[status] }}>{symbols[status]}</Text> {label}
    </Text>
  )
}
