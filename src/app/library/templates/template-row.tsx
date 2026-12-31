import { TabActions } from '@react-navigation/native'
import { uuid } from 'expo-modules-core'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { useTrainingTabs } from '@/app/use-training-tabs'
import { copyNavigation } from '@/app/workouts/copy-navigation'
import { copyTemplateToSession } from '@/app/workouts/copy-template-to-session'
import { copyToTemplate } from '@/app/workouts/copy-to-template'
import { useWorkoutNavigation } from '@/app/workouts/use-workout-navigation'
import { ActionIcon } from '@/shared/components/action-icon'
import type { ISessionProps } from '@/shared/types'
import { useSessionsStore } from '@/store/sessions-store'
import { useTemplatesStore } from '@/store/templates-store'

interface ITemplateRowProps {
  template: ISessionProps
  sets: number
}

export const TemplateRow = ({ template, sets }: ITemplateRowProps) => {
  const navigation = useWorkoutNavigation()
  const { t } = useTranslation()
  const tabs = useTrainingTabs()
  const addSession = useSessionsStore((state) => state.addSession)
  const addTemplate = useTemplatesStore((state) => state.addSession)
  const title = template.title || t('library.untitled')
  const duplicate = () => {
    const copy = copyToTemplate(template, uuid.v4, t('copy'), { mode: 'original', template: true })
    if (addTemplate(copy) === 'success') navigation.push('EditWorkout', { sessionID: copy.id })
  }
  const create = () => {
    const result = addSession(copyTemplateToSession(template, uuid.v4))
    copyNavigation(result, 'session').forEach(({ name }) => tabs.dispatch(TabActions.jumpTo(name)))
  }
  const action = (icon: 'edit' | 'copy-outline' | 'add', label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${title}`}
      className="min-h-[48px] min-w-[48px] max-w-full grow flex-row items-center justify-center gap-1.5 rounded-xl px-2 py-2 active:bg-action-disabled"
      onPress={onPress}
    >
      <ActionIcon name={icon} size={19} className={icon === 'add' ? '!text-action-create' : '!text-icon-affordance'} />
      <Text className={`shrink font-semibold ${icon === 'add' ? 'text-action-create' : 'text-content-primary'}`}>{label}</Text>
    </Pressable>
  )
  return (
    <View className="mx-4 my-1 rounded-[14px] bg-surface-menu border border-outline-row">
      <Pressable
        accessibilityRole="button"
        className="min-h-[48px] p-3 active:bg-action-disabled"
        onPress={() => navigation.push('Workout', { sessionID: template.id })}
      >
        <Text className="text-lg font-bold text-content-primary">{title}</Text>
        <Text className="text-content-primary">
          {t('library.count')} {template.exercises?.length ?? 0} · {t('library.planned')} {sets}
        </Text>
      </Pressable>
      <View className="flex-row flex-wrap border-t border-outline-separator">
        {action('edit', t('action.edit'), () => navigation.push('EditWorkout', { sessionID: template.id }))}
        {action('copy-outline', t('library.duplicate'), duplicate)}
        {action('add', t('library.create'), create)}
      </View>
    </View>
  )
}
