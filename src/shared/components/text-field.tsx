import { Pressable, TextInput, View, type TextInputProps } from 'react-native'

import { ActionIcon } from './action-icon'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import { formClasses } from '@/shared/styles/form-common-styles'

export interface IClearAction {
  label: string
  onPress: () => void
}

interface ITextFieldProps extends TextInputProps {
  clear?: IClearAction
  search?: boolean
}

export const TextField = ({ clear, search, ...input }: ITextFieldProps) => {
  const { appearance, colors } = useAppAppearance()
  const padding = search ? 'pl-10 text-base' : 'text-xl'

  return (
    <View className="justify-center">
      <TextInput
        {...input}
        keyboardAppearance={appearance}
        placeholderTextColor={colors.content.primary}
        className={`${formClasses.field} text-content-primary focus:border-field-checked ${padding} ${clear ? 'pr-12' : ''}`}
      />
      {search && (
        <View pointerEvents="none" className="absolute left-3">
          <ActionIcon name="search" size={20} />
        </View>
      )}
      {clear && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={clear.label}
          className="absolute right-0 h-[48px] w-[48px] items-center justify-center active:opacity-70"
          onPress={clear.onPress}
        >
          <ActionIcon name="close" size={22} />
        </Pressable>
      )}
    </View>
  )
}
