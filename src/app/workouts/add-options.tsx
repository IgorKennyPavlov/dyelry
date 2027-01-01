import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { ActionButton } from '@/shared/components/action-button'
import { SelectChevron } from '@/shared/components/select-chevron'

interface IProps {
  expanded: boolean
  title: string
  add: () => void
  options: () => void
}

export const AddOptions = ({ title, add, options, expanded }: IProps) => {
  const { t } = useTranslation()

  return (
    <View className="flex-row gap-0.5">
      <ActionButton title={title} fillRow icon="add" onPress={add} />
      <Pressable
        accessible
        accessibilityState={{ expanded }}
        accessibilityRole="button"
        accessibilityLabel={t('plan.more') + ', ' + title}
        onPress={options}
        className="w-[56px] bg-action-positive items-center justify-center active:opacity-75"
      >
        <SelectChevron expanded={expanded} className="!text-action-inverse" />
      </Pressable>
    </View>
  )
}
