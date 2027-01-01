import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { ProgramSummary } from './program-summary'

import { useRootNavigation } from '@/app/use-root-navigation'
import { ActionIcon } from '@/shared/components/action-icon'
import type { TProgram } from '@/shared/programs/program'

interface IProgramListItemProps {
  program: TProgram
  picker?: boolean
}

export const ProgramListItem = ({ program, picker }: IProgramListItemProps) => {
  const { t } = useTranslation()
  const root = useRootNavigation()
  const { id, title, steps, next } = program

  const showSteps = () => root.navigate('ProgramSteps', { programID: id })

  const open = () => {
    if (!picker || next === null) return showSteps()

    root.navigate('ProgramPreview', { programID: id, stepID: steps[next].id })
  }

  return (
    <View className="flex-row items-center border border-outline-field rounded-2xl">
      <Pressable className="p-3 flex-1 gap-3" accessibilityRole="button" onPress={open}>
        <ProgramSummary program={program} compact />
        <Text className="text-base font-bold text-content-primary">
          {next === null ? t('program.end') : '→ ' + t('program.next') + ' · ' + (next + 1) + '. ' + steps[next].title}
        </Text>
      </Pressable>

      {picker && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('program.all') + ', ' + title}
          onPress={showSteps}
          className="min-h-[52px] w-14 justify-center items-center"
        >
          <ActionIcon name="list" size={26} />
        </Pressable>
      )}
    </View>
  )
}
