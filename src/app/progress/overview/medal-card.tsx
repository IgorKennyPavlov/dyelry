import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { dateText } from './evidence'
import { MedalImage } from './medal-image'
import type { TMedal } from './medals'

interface IMedalCardProps {
  medal: TMedal
  onPress?: () => void
}

export const MedalCard = ({ medal, onPress }: IMedalCardProps) => {
  const { t } = useTranslation()
  const { movement, day } = medal.after[0]
  const category = t('game.' + medal.kind)
  const date = dateText(day)
  const Container = onPress ? Pressable : View
  const surface = onPress ? 'bg-surface-menu active:opacity-70' : 'bg-surface-app'

  return (
    <Container
      accessible
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={[category, movement, date].join(', ')}
      onPress={onPress}
      className={`w-[48.5%] items-center rounded-2xl border border-[#c6923940] px-2 py-3 gap-1 ${surface}`}
    >
      <MedalImage kind={medal.kind} size={112} />
      <Text className="mt-1 text-base font-bold text-content-primary text-center" numberOfLines={1} adjustsFontSizeToFit>
        {category}
      </Text>
      <Text className="text-base text-center text-content-primary">{movement}</Text>
      <View className="flex-1 justify-end">
        <Text className="text-sm text-content-primary opacity-75">{date}</Text>
      </View>
    </Container>
  )
}
