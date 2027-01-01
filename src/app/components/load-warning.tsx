import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useProgressNavigation } from '@/app/progress/use-progress-navigation'
import { setHistoryRoutes } from '@/app/workouts/set-history-routes'
import { useSessionNavigation } from '@/app/workouts/use-workout-navigation'
import { loadFormula } from '@/shared/body-load'
import { ActionIcon } from '@/shared/components/action-icon'
import { SidesReadable } from '@/shared/constants'
import type { ILoadIssue } from '@/shared/load-issues'

interface IWarningProps {
  issues: ILoadIssue[]
  progress?: boolean
}

export const LoadWarning = ({ issues, progress }: IWarningProps) => {
  const { t, i18n } = useTranslation()
  const sessions = useSessionNavigation()
  const reports = useProgressNavigation()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const close = () => {
    setSearch('')
    setOpen(false)
  }
  if (!issues.length) return null
  const label = progress ? t('bodyweight.excluded', { count: issues.length }) : t('bodyweight.warning')
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        className="min-h-[48px] min-w-[48px] flex-row items-center justify-center gap-2"
        onPress={(event) => {
          event.stopPropagation()
          setOpen(true)
        }}
      >
        <ActionIcon name="info" size={28} className="!text-action-danger" />
        {progress && <Text className="flex-1 text-base font-semibold text-action-danger">{label}</Text>}
      </Pressable>
      {open && (
        <Modal transparent onRequestClose={close}>
          <SafeAreaView className="flex-1 justify-center bg-black/60 p-4">
            <View accessibilityViewIsModal className="max-h-full rounded-2xl bg-surface-menu p-4">
              <View className="flex-row items-center">
                <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-content-primary">
                  {t('bodyweight.review')}
                </Text>
                <Pressable
                  accessibilityLabel={t('action.cancel')}
                  accessibilityRole="button"
                  className="min-h-[48px] min-w-[48px] items-center justify-center"
                  onPress={close}
                >
                  <ActionIcon name="close" size={26} className="!text-icon-affordance" />
                </Pressable>
              </View>
              <Text className="text-base text-content-primary mb-3">{t('bodyweight.negative')}</Text>
              {issues.length > 10 && (
                <TextInput
                  accessibilityLabel={t('bodyweight.search')}
                  placeholder={t('bodyweight.search')}
                  className="min-h-[48px] rounded-xl border border-outline-field px-3 text-content-primary"
                  value={search}
                  onChangeText={setSearch}
                />
              )}
              <ScrollView keyboardShouldPersistTaps="handled">
                {issues.map(({ sessionID, exerciseID, setID, title, number, session, date, side, kg, load, rate }) => {
                  const description = [
                    date?.toLocaleDateString(i18n.language),
                    session,
                    title,
                    '#' + number,
                    side && t(SidesReadable.get(side) ?? ''),
                  ]
                    .filter(Boolean)
                    .join(' · ')
                  if (!description.toLowerCase().includes(search.trim().toLowerCase())) return null
                  const params = { sessionID, exerciseID, setID }
                  return (
                    <View key={JSON.stringify(params)} className="border-t border-outline-row">
                      <Pressable
                        accessibilityRole="button"
                        className="min-h-[56px] justify-center py-2"
                        onPress={() => {
                          close()
                          if (progress) reports.push('ReviewSet', params)
                          else {
                            const routes = setHistoryRoutes(sessions.getState().routes, params)
                            sessions.reset({ index: routes.length - 1, routes: [...routes] })
                          }
                        }}
                      >
                        <View className="flex-row items-center gap-2">
                          <Text className="flex-1 font-semibold text-base text-content-primary">{description}</Text>
                          <ActionIcon name="goTo" size={21} />
                        </View>
                        <Text className="text-base text-content-primary">
                          {loadFormula(load, rate, i18n.language)} = {t('workout.kg', { value: String(kg) })}
                        </Text>
                      </Pressable>
                      {progress && (
                        <Pressable
                          className="min-h-[48px] justify-center"
                          accessibilityRole="button"
                          onPress={() => {
                            close()
                            reports.push('ExerciseData', { exerciseTitle: title })
                          }}
                        >
                          <View className="flex-row items-center gap-2">
                            <ActionIcon name="edit" size={24} />
                            <Text className="shrink text-base font-bold text-content-primary">{t('bodyweight.data')}</Text>
                          </View>
                        </Pressable>
                      )}
                    </View>
                  )
                })}
              </ScrollView>
            </View>
          </SafeAreaView>
        </Modal>
      )}
    </>
  )
}
