import Ionicons from '@expo/vector-icons/Ionicons'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { ActionButton } from '@/shared/components/action-button'

interface IProps {
  title: string
  add: () => void
  options: () => void
}
export const AddOptions = ({ title, add, options }: IProps) => {
  const { t } = useTranslation()
  return (
    <View className="flex-row gap-0.5">
      <ActionButton title={title} fillRow icon="add" onPress={add} />
      <Pressable
        accessible
        accessibilityRole="button"
        accessibilityLabel={t('plan.more') + ', ' + title}
        onPress={options}
        className="w-[56px] bg-action-positive items-center justify-center active:opacity-75"
      >
        <Ionicons name="chevron-down" size={25} className="!text-action-inverse" accessible={false} />
      </Pressable>
    </View>
  )
}
