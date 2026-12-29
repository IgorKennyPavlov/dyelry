import Ionicons from '@expo/vector-icons/Ionicons'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, TextInput, View } from 'react-native'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'

interface ISearchFieldProps {
  label: string
  hint?: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
  action?: ReactNode
}

export const SearchField = ({ label, hint, placeholder = label, value, onChange, action }: ISearchFieldProps) => {
  const { appearance, colors } = useAppAppearance()
  const { t } = useTranslation()
  return (
    <View className="flex-row gap-2">
      <View className="flex-1 flex-row items-center rounded-[14px] border border-outline-field">
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={hint}
          placeholderTextColor={colors.content.primary}
          keyboardAppearance={appearance}
          placeholder={placeholder}
          className="min-h-[48px] flex-1 pl-10 pr-2 text-base text-content-primary"
          value={value}
          onChangeText={onChange}
          returnKeyType="search"
        />
        <View pointerEvents="none" className="absolute left-3">
          <Ionicons name="search-outline" size={20} className="!text-icon-affordance" accessible={false} />
        </View>
        {!!value && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('action.clearSearch')}
            className="min-h-[48px] w-[48px] items-center justify-center active:opacity-70"
            onPress={() => onChange('')}
          >
            <Ionicons name="close" size={22} className="!text-icon-affordance" accessible={false} />
          </Pressable>
        )}
      </View>
      {action}
    </View>
  )
}
