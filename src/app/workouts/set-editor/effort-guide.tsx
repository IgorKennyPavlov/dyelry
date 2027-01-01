import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { effortTextClasses } from '../effort-styles'

import { DetailsSheet } from '@/shared/components/details-sheet'
import { FeelsReadable, FeelColorRoles } from '@/shared/constants'

interface IEffortGuideProps {
  close: () => void
}

export const EffortGuide = ({ close }: IEffortGuideProps) => {
  const { t } = useTranslation()

  return (
    <DetailsSheet title={t('effort.title')} close={close}>
      <Text className="text-lg font-semibold text-content-primary">{t('effort.question')}</Text>
      <Text className="text-base text-content-primary">{t('effort.intro')}</Text>
      {Array.from(FeelsReadable, ([feel, key]) => (
        <View key={feel} accessible className="border-t border-outline-field pt-2 gap-1">
          <Text className={'text-lg font-bold ' + effortTextClasses[FeelColorRoles[feel]]}>{t(key)}</Text>
          <Text className="text-base text-content-primary">{t('effort.' + feel)}</Text>
        </View>
      ))}
      {['single', 'hold'].map((item) => (
        <View key={item} accessible className="gap-1">
          <Text className="text-lg font-bold text-content-primary">{t('effort.' + item + 'Title')}</Text>
          <Text className="text-base text-content-primary">{t('effort.' + item)}</Text>
        </View>
      ))}
    </DetailsSheet>
  )
}
