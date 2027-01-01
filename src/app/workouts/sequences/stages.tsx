import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, Pressable, View } from 'react-native'

import { StageSheet } from './stage-sheet'
import { PrescriptionText } from '../prescription-text'

import { ActionButton } from '@/shared/components/action-button'
import { ActionIcon } from '@/shared/components/action-icon'
import type { TPrescription } from '@/shared/prescription'
import type { IExerciseDataProps } from '@/shared/types'

interface IProps {
  settings?: IExerciseDataProps
  side?: boolean
  stages: TPrescription[]
  update: (stages: TPrescription[]) => void
}

export const Stages = ({ settings, stages, update, side = true }: IProps) => {
  const { t } = useTranslation()
  const [active, open] = useState<number>()

  const close = () => open(undefined)
  const title = (i: number) => t('sequence.position') + ' ' + (i + 1)

  return (
    <View className="gap-2">
      {stages.map((p, i) => (
        <View key={i} className="flex-row gap-2 items-center border-b border-outline-row">
          <Pressable accessibilityRole="button" onPress={() => open(i)} className="flex-1 py-3 min-h-[48px] flex-row items-center gap-2">
            <ActionIcon name="targets" size={24} />
            <View className="flex-1">
              <Text className="text-lg font-bold text-content-primary">{title(i)}</Text>
              {Object.keys(p).length ? <PrescriptionText value={p} /> : <Text className="text-base text-content-primary">{t('plan.title')}</Text>}
            </View>
          </Pressable>

          {stages.length > 2 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('drop.remove') + ' ' + (i + 1)}
              className="min-h-[48px] w-[48px] items-center justify-center"
              onPress={() => update(stages.filter((_, j) => i !== j))}
            >
              <ActionIcon name="delete" size={24} className="!text-action-danger" />
            </Pressable>
          )}
        </View>
      ))}

      <ActionButton title={t('drop.stage')} icon="add" rounded tone="secondary" onPress={() => update([...stages, {}])} />

      {active !== undefined && (
        <StageSheet
          title={title(active)}
          settings={settings}
          side={side}
          value={stages[active]}
          save={(value) => {
            update(stages.map((p, i) => (i === active ? value : p)))
            close()
          }}
          close={close}
        />
      )}
    </View>
  )
}
