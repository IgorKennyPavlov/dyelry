import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { MusclePicker } from './muscle-picker'
import { OriginalValues } from './original-values'

import { ActionIcon } from '@/shared/components/action-icon'
import type { TFormWithField } from '@/shared/components/forms/form-types'
import { Input } from '@/shared/components/forms/input'
import { MusclesReadable, type TMuscle } from '@/shared/constants'
import type { TComparison } from '@/shared/movements'
import type { IExerciseDataProps } from '@/shared/types'

interface IMuscleSharesProps {
  form: TFormWithField
  original?: TComparison
  assigned: TMuscle[]
  onRemove: (index: number) => void
  onSelect: (muscle: TMuscle) => void
}

const originalShare = (muscle: TMuscle) => (settings: IExerciseDataProps) => {
  const share = settings.loadingDistribution[muscle]
  if (share === undefined) return '-'
  return share === null ? '' : share + '%'
}

export const MuscleShares = ({ form, original, assigned, onRemove, onSelect }: IMuscleSharesProps) => {
  const { t } = useTranslation()
  const removed = Array.from(MusclesReadable).filter(
    ([key]) => !assigned.includes(key) && original?.some((item) => item.settings?.loadingDistribution[key] !== undefined),
  )

  return (
    <>
      <Text accessibilityRole="header" className="mt-6 text-xl font-bold text-content-primary">
        {t('label.muscleGroup')}
      </Text>
      <Text className="mt-1 mb-3 text-base text-content-primary">{t('movement.shares')}</Text>

      {assigned.map((key, index) => {
        const muscle = t(MusclesReadable.get(key)!)
        return (
          <View key={key} className="mb-3">
            <View className="flex-row items-end gap-2">
              <Input form={form} name={`loadingDistribution[${index}].value`} label={`${muscle} (%)`} inputMode="numeric" className="flex-1" />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('movement.removeMuscle', { muscle })}
                className="w-[48px] min-h-[54px] items-center justify-center active:opacity-70"
                onPress={() => onRemove(index)}
              >
                <ActionIcon name="close" size={26} className="!text-icon-indicator" />
              </Pressable>
            </View>
            <OriginalValues original={original} value={originalShare(key)} />
          </View>
        )
      })}

      {removed.map(([key, label]) => (
        <View key={key}>
          <Text className="text-base text-content-primary font-semibold">{t(label)}</Text>
          <OriginalValues original={original} value={originalShare(key)} />
        </View>
      ))}

      <MusclePicker assigned={assigned} onSelect={onSelect} />
    </>
  )
}
