import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, Pressable, Keyboard } from 'react-native'

import { ExerciseOverview } from './exercises/exercise-overview'
import { MuscleOverview } from './muscles/muscle-overview'
import { PeriodSelector } from './period/period-selector'

import { TrainingRoot } from '@/app/components/training-root'

export const ProgressScreen = () => {
  const { t } = useTranslation()
  const [exercises, setExercises] = useState(false)
  const header = (
    <>
      <View className="flex-row gap-1">
        {(['groups', 'movements'] as const).map((key) => {
          const chosen = exercises === (key === 'movements')
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: chosen }}
              className={`flex-1 min-h-[48px] justify-center rounded-[14px] p-2 active:opacity-70 ${chosen ? 'bg-action-primary' : 'bg-surface-menu'}`}
              onPress={() => {
                Keyboard.dismiss()
                setExercises(key === 'movements')
              }}
            >
              <Text className={`text-center font-semibold ${chosen ? 'text-action-ink' : 'text-content-primary'}`}>{t('progress.' + key)}</Text>
            </Pressable>
          )
        })}
      </View>
      <PeriodSelector />
    </>
  )
  return (
    <TrainingRoot titleKey="stats">
      <View className={exercises ? 'hidden' : 'flex-1'}>
        <MuscleOverview header={exercises ? null : header} />
      </View>
      <View className={exercises ? 'flex-1' : 'hidden'}>
        <ExerciseOverview header={exercises ? header : null} />
      </View>
    </TrainingRoot>
  )
}
