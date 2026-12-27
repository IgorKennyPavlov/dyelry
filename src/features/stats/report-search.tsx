import { useTranslation } from 'react-i18next'
import { TextInput, View, Pressable, Text } from 'react-native'

import { useAppAppearance } from '@/global/appearance/appearance-provider'

interface ISearchProps {
  value: string
  onChange: (value: string) => void
  label: string
}
export const ReportSearch = ({ value, onChange, label }: ISearchProps) => {
  const { appearance, colors } = useAppAppearance()
  const { t } = useTranslation()
  return (
    <View className="flex-row items-center rounded-[14px] border border-outline-row">
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.content.primary}
        keyboardAppearance={appearance}
        placeholder={t('progress.search')}
        className="flex-1 min-h-[52px] px-3 text-base text-content-primary"
        value={value}
        onChangeText={onChange}
        returnKeyType="search"
      />
      {!!value && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('progress.clear')}
          className="min-h-[48px] w-[48px] justify-center items-center"
          onPress={() => onChange('')}
        >
          <Text className="text-xl text-content-primary">×</Text>
        </Pressable>
      )}
    </View>
  )
}
