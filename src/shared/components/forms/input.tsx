import { useState, useCallback } from 'react'
import { View, Text, type TextInputContentSizeChangeEvent, type InputModeOptions } from 'react-native'

import { AutocompleteList } from './autocomplete-list'
import type { TFormWithField } from './form-types'
import { TextField, type IClearAction } from '../text-field'

import { formClasses } from '@/shared/styles/form-common-styles'

interface IFormInputProps {
  form: TFormWithField
  name: string
  label?: string
  className?: string
  inputMode?: InputModeOptions
  multiline?: boolean
  autocomplete?: string[]
  required?: boolean
  clear?: IClearAction
}

export const Input = (props: IFormInputProps) => {
  const { form, name, label, className, inputMode, multiline, required, autocomplete, clear } = props

  const [commentHeight, setCommentHeight] = useState(0)
  const [valueChanged, setValueChanged] = useState(false)

  const updateHeight = useCallback(
    (e: TextInputContentSizeChangeEvent) => {
      if (multiline) {
        setCommentHeight(e.nativeEvent.contentSize.height + 24)
      }
    },
    [multiline],
  )

  return (
    <form.Field name={name}>
      {(field) => {
        const selectOption = (option: string) => {
          setValueChanged(false)
          field.handleChange(option)
        }

        return (
          <View className={className}>
            <Text className={formClasses.label}>
              {required && <Text className={formClasses.required}>* </Text>}
              {label || name}
            </Text>

            <TextField
              clear={clear}
              inputMode={inputMode}
              multiline={multiline}
              accessibilityLabel={label || name}
              style={multiline ? { height: commentHeight } : undefined}
              value={field.state.value}
              onChangeText={(val: string) => {
                setValueChanged(true)
                field.handleChange(val)
              }}
              onBlur={field.handleBlur}
              onContentSizeChange={updateHeight}
            />
            {autocomplete && valueChanged && (
              <AutocompleteList options={autocomplete} query={field.state.value} onDismiss={() => setValueChanged(false)} onSelect={selectOption} />
            )}
          </View>
        )
      }}
    </form.Field>
  )
}
