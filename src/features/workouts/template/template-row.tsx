import Ionicons from '@expo/vector-icons/Ionicons'
import { uuid } from 'expo-modules-core'
import { useNavigation, useRouter } from 'expo-router'
import { TabActions } from 'expo-router/react-navigation'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { copyNavigation } from '../copy-navigation'
import { copyTemplateToSession } from '../copy-template-to-session'
import { copyToTemplate } from '../copy-to-template'

import type { ISessionProps } from '@/global/types'
import { useSessionsStore } from '@/store/persistent-store/sessions-store'
import { useTemplatesStore } from '@/store/persistent-store/templates-store'

interface ITemplateRowProps {
  template: ISessionProps
  sets: number
}

export const TemplateRow = ({ template, sets }: ITemplateRowProps) => {
  const router = useRouter()
  const { t } = useTranslation()
  const tabs = useNavigation('/(tabs)')
  const addSession = useSessionsStore((state) => state.addSession)
  const addTemplate = useTemplatesStore((state) => state.addSession)
  const title = template.title || t('library.untitled')
  const duplicate = () => {
    const copy = copyToTemplate(template, uuid.v4, t('copy'))
    if (addTemplate(copy) === 'success') router.push({ pathname: '/template/editor', params: { sessionID: copy.id } })
  }
  const create = () => {
    const result = addSession(copyTemplateToSession(template, uuid.v4))
    copyNavigation(result, 'session').forEach(({ name }) => tabs.dispatch(TabActions.jumpTo(name)))
  }
  const action = (icon: 'pencil-outline' | 'copy-outline' | 'add', label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${title}`}
      className="min-h-[48px] min-w-[48px] max-w-full grow flex-row items-center justify-center gap-1.5 rounded-xl px-2 py-2 active:bg-action-disabled"
      onPress={onPress}
    >
      <Ionicons name={icon} size={19} className={icon === 'add' ? '!text-action-create' : '!text-icon-affordance'} accessible={false} />
      <Text className={`shrink font-semibold ${icon === 'add' ? 'text-action-create' : 'text-content-primary'}`}>{label}</Text>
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
        {action('pencil-outline', t('action.edit'), () => router.push({ pathname: '/template/editor', params: { sessionID: template.id } }))}
        {action('copy-outline', t('library.duplicate'), duplicate)}
        {action('add', t('library.create'), create)}
      </View>
    </View>
  )
}
