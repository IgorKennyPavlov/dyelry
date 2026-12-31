import { useNavigation, TabActions } from '@react-navigation/native'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'

import { ProfileMenu } from '@/app/profiles/profile-menu'
import { useAppAppearance } from '@/shared/appearance/appearance-provider'

interface ITrainingRootProps {
  children: ReactNode
  titleKey: 'sessionList' | 'library' | 'stats'
  section?: 'template' | 'exercise-data' | 'programs'
}

export const TrainingRoot = ({ children, titleKey, section }: ITrainingRootProps) => {
  const { t } = useTranslation()
  const { colors } = useAppAppearance()
  const navigation = useNavigation()
  return (
    <View className="flex-1">
      <SafeAreaView edges={['top', 'left', 'right']} className="bg-header-surface">
        <View className="min-h-[56px] flex-row items-center gap-2 pl-4">
          <Svg width={30} height={20} viewBox="0 0 36 24" accessible={false}>
            <Path fill={colors.action.primary} d="M1 11h3l2-7h4l-4 16H2l1-6H0zm8 12L15 1h5l-6 22zm10-12h5l2-8h5l-5 18h-5l2-7h-5zm10 5 2-8h4l-2 8z" />
          </Svg>
          <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-header-foreground">
            {t(`header.${titleKey}`)}
          </Text>
          <ProfileMenu />
        </View>
        {section && (
          <View className="mx-4 mb-2 flex-row rounded-[14px] bg-action-secondary p-1">
            {(['template', 'exercise-data', 'programs'] as const).map((name) => {
              const selected = section === name
              return (
                <Pressable
                  key={name}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    if (!selected)
                      navigation.dispatch(TabActions.jumpTo(name === 'template' ? 'Templates' : name === 'programs' ? 'Programs' : 'Exercises'))
                  }}
                  className={`min-h-[48px] flex-1 items-center justify-center rounded-xl px-1 ${selected ? 'bg-action-primary' : ''}`}
                >
                  <Text
                    numberOfLines={2}
                    adjustsFontSizeToFit
                    className={`text-center text-base font-bold ${selected ? 'text-action-ink' : 'text-content-primary'}`}
                  >
                    {t(name === 'template' ? 'header.templates' : name === 'programs' ? 'backup.programs' : 'header.exercises')}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        )}
      </SafeAreaView>
      {children}
    </View>
  )
}
