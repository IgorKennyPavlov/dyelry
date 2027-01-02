import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, Pressable, Keyboard } from 'react-native'

import { ExerciseOverview } from './exercises/exercise-overview'
import { MuscleOverview } from './muscles/muscle-overview'
import { useEnabled } from './overview/game-provider'
import { Overview } from './overview/overview'
import { PeriodSelector } from './period/period-selector'

import { TrainingRoot } from '@/app/components/training-root'

export const ProgressScreen = () => {
  const { t } = useTranslation()
  const enabled = useEnabled()
  const tabs = enabled ? ['overview', 'groups', 'movements'] : ['groups', 'movements']
  const [tab, setTab] = useState(tabs[0])
  const [previous, setPrevious] = useState(enabled)
  if (previous !== enabled) {
    setPrevious(enabled)
    setTab(tabs[0])
  }
  const exercises = tab === 'movements'
  const muscles = tab === 'groups'

  const header = (
    <>
      <View className="flex-row flex-wrap gap-1">
        {tabs.map((key) => {
          const chosen = tab === key
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: chosen }}
              className={`grow shrink min-h-[48px] justify-center rounded-[14px] p-2 active:opacity-70 ${chosen ? 'bg-action-primary' : 'bg-surface-menu'}`}
              onPress={() => {
                Keyboard.dismiss()
                setTab(key)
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
      {enabled && tab === 'overview' && <Overview header={header} />}
      <View className={muscles ? 'flex-1' : 'hidden'}>
        <MuscleOverview header={muscles ? header : null} />
      </View>
      <View className={exercises ? 'flex-1' : 'hidden'}>
        <ExerciseOverview header={exercises ? header : null} />
      </View>
    </TrainingRoot>
  )
}
