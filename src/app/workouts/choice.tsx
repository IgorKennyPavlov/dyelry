import { Pressable, Text, View } from 'react-native'

interface IChoiceProps<T extends string> {
  label: string
  choices: readonly T[]
  value?: T
  onChange: (next: T) => void
  text: (item: T) => string
  disabled?: (item: T) => boolean
}

export const Choice = <T extends string>({ label, choices, value, onChange, text, disabled }: IChoiceProps<T>) => (
  <View className="gap-2">
    <Text className="font-bold text-base text-content-primary">{label}</Text>

    <View className="flex-row gap-2 flex-wrap">
      {choices.map((item) => (
        <Pressable
          key={item}
          disabled={disabled?.(item)}
          onPress={() => onChange(item)}
          accessibilityRole="radio"
          accessibilityLabel={text(item)}
          accessibilityState={{ checked: item === value, disabled: !!disabled?.(item) }}
          className={
            'min-h-[48px] grow justify-center rounded-xl border px-3 py-2 ' +
            (item === value ? 'border-field-checked bg-surface-autocomplete' : 'border-transparent bg-action-secondary')
          }
        >
          <Text className={'text-base text-center font-semibold ' + (disabled?.(item) ? 'text-action-unavailable' : 'text-content-primary')}>
            {item === value ? '✓ ' : ''}
            {text(item)}
          </Text>
        </Pressable>
      ))}
    </View>
  </View>
)
