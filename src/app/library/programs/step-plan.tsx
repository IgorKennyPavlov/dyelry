import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { PrescriptionText } from '@/app/workouts/prescription-text'
import type { TStep } from '@/shared/programs/program'

interface IProps {
  step: TStep
}

export const StepPlan = ({ step }: IProps) => {
  const { t } = useTranslation()

  return (
    <View className="gap-3">
      {!!step.guidance && <Text className="text-base text-content-primary">{step.guidance}</Text>}

      {step.exercises.map((e) => (
        <View key={e.id} className="border-t border-outline-field pt-3">
          <Text className="text-lg font-bold text-content-primary">{e.title}</Text>
          {!!e.guidance && <Text className="text-base text-content-primary">{e.guidance}</Text>}
          {e.sets.map((s, i) => (
            <View key={s.id} className="flex-row items-center gap-3">
              <Text className="py-1 text-base text-content-primary">{i + 1}</Text>
              <View className="flex-1">
                {s.prescription ? (
                  <PrescriptionText value={s.prescription} />
                ) : (
                  <Text className="text-base text-content-primary">{t('program.open')}</Text>
                )}
              </View>
            </View>
          ))}
        </View>
      ))}

      {step.sequences?.map((seq) => (
        <View key={seq.id} className="rounded-xl p-3 bg-action-secondary">
          <Text className="text-lg font-bold text-content-primary">{seq.title}</Text>
          <Text className="text-base text-content-primary">
            {seq.order
              .map((p) => {
                const e = step.exercises.find((e) => e.id === p.exerciseID)!
                return e.title + ' #' + (e.sets.findIndex((s) => s.id === p.setID) + 1)
              })
              .join(' → ')}
          </Text>
        </View>
      ))}

      {step.restDaysAfter !== undefined && (
        <Text className="text-base font-semibold text-content-primary">{t('program.rest', { n: step.restDaysAfter })}</Text>
      )}
    </View>
  )
}
