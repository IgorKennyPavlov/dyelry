import { useState, useCallback } from 'react'
import { View, Text, TextInput, type TextInputContentSizeChangeEvent, Pressable, ScrollView, Dimensions, type InputModeOptions } from 'react-native'

import type { TFormWithField } from './form-types'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import { formClasses } from '@/global/styles/form-common-styles'

interface IFormInputProps {
  form: TFormWithField
  name: string
  label?: string
  className?: string
  inputMode?: InputModeOptions
  multiline?: boolean
  autocomplete?: string[]
  required?: boolean
}

export const Input = (props: IFormInputProps) => {
  const { form, name, label, className, inputMode, multiline, required, autocomplete } = props

  const { appearance } = useAppAppearance()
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
        const renderAutocompleteList = (options: string[]) => {
          const filtered = options.filter((option) => option.toLowerCase().includes(field.state.value.trim().toLowerCase()))

          if (!filtered.length) return

          return (
            <>
              <Pressable
                onPress={() => setValueChanged(false)}
                style={{
                  position: 'absolute',
                  minHeight: Dimensions.get('window').height,
                  minWidth: Dimensions.get('window').width,
                }}
              />
              <ScrollView className="absolute top-full z-[9] w-full max-h-[200px] border border-t-0 bg-surface-autocomplete border-outline-field rounded-b-lg">
                {filtered.map((option, idx) => (
                  <Pressable
                    key={idx}
                    className="h-10 justify-center mx-3"
                    onPress={() => {
                      setValueChanged(false)
                      field.handleChange(option)
                    }}
                  >
                    <Text className="text-content-primary text-xl">{option}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          )
        }

        return (
          <View className={className}>
            <Text className={formClasses.label}>
              {required && <Text className={formClasses.required}>* </Text>}
              {label || name}
            </Text>

            <TextInput
              keyboardAppearance={appearance}
              inputMode={inputMode}
              multiline={multiline}
              className="text-xl text-content-primary border border-outline-field justify-center"
              style={{ height: multiline ? commentHeight : 44 }}
              value={field.state.value}
              onChangeText={(val: string) => {
                setValueChanged(true)
                field.handleChange(val)
              }}
              onBlur={field.handleBlur}
              onContentSizeChange={updateHeight}
            />
            {autocomplete && field.state.value.trim() && valueChanged && renderAutocompleteList(autocomplete)}
          </View>
        )
      }}
    </form.Field>
  )
}
