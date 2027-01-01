import { useTranslation } from 'react-i18next'
import { TextInput, View, Pressable } from 'react-native'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { ActionIcon } from '@/shared/components/action-icon'

interface IWorkoutSearchProps {
  label: string
  query: string
  onChange: (value: string) => void
}

export const WorkoutSearch = ({ label, query, onChange }: IWorkoutSearchProps) => {
  const { appearance, colors } = useAppAppearance()
  const { t } = useTranslation()
  return (
    <View className="mx-4 my-2 flex-row items-center rounded-[14px] border border-outline-row bg-surface-menu">
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.content.primary}
        keyboardAppearance={appearance}
        placeholder={label}
        value={query}
        onChangeText={onChange}
        className="min-h-[48px] flex-1 px-3 text-base text-content-primary"
      />
      {!!query && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('list.session.clear')}
          className="w-[48px] min-h-[48px] justify-center items-center"
          onPress={() => onChange('')}
        >
          <ActionIcon name="close" size={22} />
        </Pressable>
      )}
    </View>
  )
}
