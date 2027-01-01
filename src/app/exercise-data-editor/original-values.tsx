import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import type { TComparison } from '@/shared/movements'
import type { IExerciseDataProps } from '@/shared/types'

interface IOriginalValuesProps {
  original?: TComparison
  value: (settings: IExerciseDataProps) => string
}

export const OriginalValues = ({ original, value }: IOriginalValuesProps) => {
  const { t } = useTranslation()
  if (!original) return null

  const labels = original.map(({ settings }) => (settings ? value(settings) : t('rename.absent')))
  const changed = labels[0] !== labels[1]

  return (
    <View className="gap-1 mt-1 mb-2">
      {original.map(({ title }, index) => (
        <Text key={index} className={changed ? 'text-base font-semibold text-content-primary' : 'text-base text-content-primary opacity-70'}>
          {title} · {labels[index]}
        </Text>
      ))}
    </View>
  )
}
