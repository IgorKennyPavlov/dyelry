import { Pressable, ScrollView, Text } from 'react-native'

interface IAutocompleteListProps {
  options: string[]
  query: string
  onDismiss: () => void
  onSelect: (value: string) => void
}

export const AutocompleteList = ({ options, query, onDismiss, onSelect }: IAutocompleteListProps) => {
  const search = query.trim().toLowerCase()
  if (!search) return null

  const filtered = options.filter((option) => option.toLowerCase().includes(search))
  if (!filtered.length) return null

  return (
    <>
      <Pressable className="absolute min-h-screen min-w-[100vw]" onPress={onDismiss} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        className="absolute top-full z-[9] w-full max-h-[200px] border border-t-0 bg-surface-autocomplete border-outline-field rounded-b-lg"
      >
        {filtered.map((option, index) => (
          <Pressable key={index} className="min-h-[48px] justify-center px-3 py-2 active:bg-surface-menu" onPress={() => onSelect(option)}>
            <Text className="text-content-primary text-xl">{option}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </>
  )
}
