import { uuid } from 'expo-modules-core'
import { useNavigation, router } from 'expo-router'
import { TabActions } from 'expo-router/react-navigation'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { copyTemplateToSession } from '../copy-template-to-session'

import type { ISessionProps } from '@/global/types'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface ITemplateRowProps {
  template: ISessionProps
  sets: number
}

export const TemplateRow = ({ template, sets }: ITemplateRowProps) => {
  const { t } = useTranslation()
  const tabs = useNavigation('/(tabs)')
  const addSession = useSessionsStore((state) => state.addSession)
  const addTemplate = useTemplatesStore((state) => state.addSession)
  const title = template.title || t('library.untitled')
  const duplicate = () => {
    const copy = {
      ...template,
      id: uuid.v4(),
      title: `${title} (${t('library.duplicate')})`,
      exercises: template.exercises?.map((exercise) => ({
        ...exercise,
        id: uuid.v4(),
        sets: exercise.sets?.map((set) => ({ ...set, id: uuid.v4() })),
      })),
    }
    if (addTemplate(copy) === 'success') router.push({ pathname: '/template/editor', params: { sessionID: copy.id } })
  }
  const create = () => {
    if (addSession(copyTemplateToSession(template, uuid.v4)) === 'success') tabs.dispatch(TabActions.jumpTo('session'))
  }
  const action = (label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${title}`}
      className="min-h-[48px] min-w-[48px] max-w-full justify-center px-2 active:bg-action-disabled"
      onPress={onPress}
    >
      <Text className="font-semibold text-content-primary">{label}</Text>
    </Pressable>
  )
  return (
    <View className="mx-4 my-1 rounded-[14px] bg-surface-menu border border-outline-row">
      <Pressable
        accessibilityRole="button"
        className="min-h-[48px] p-3 active:bg-action-disabled"
        onPress={() => router.push({ pathname: '/template/[sessionID]', params: { sessionID: template.id } })}
      >
        <Text className="text-lg font-bold text-content-primary">{title}</Text>
        <Text className="text-content-primary">
          {t('library.count')} {template.exercises?.length ?? 0} · {t('library.planned')} {sets}
        </Text>
      </Pressable>
      <View className="flex-row flex-wrap border-t border-outline-separator">
        {action(t('action.edit'), () => router.push({ pathname: '/template/editor', params: { sessionID: template.id } }))}
        {action(t('library.duplicate'), duplicate)}
        {action(t('library.create'), create)}
      </View>
    </View>
  )
}
