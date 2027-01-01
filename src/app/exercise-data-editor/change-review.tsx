import { useIsFocused } from '@react-navigation/native'
import { useTranslation } from 'react-i18next'
import { Modal, Text, ScrollView, View, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ImpactList } from './impact-list'

import { useRootNavigation } from '@/app/use-root-navigation'
import { useTrainingTabs } from '@/app/use-training-tabs'
import { attempt } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import type { TMovementReview } from '@/store/convert-loads'

interface IChangeReviewProps {
  review: TMovementReview
  cancel: () => void
  finish: () => void
}
export const ChangeReview = ({ review, cancel, finish }: IChangeReviewProps) => {
  const { t } = useTranslation()
  const { impact } = review
  const { change, running, recorded, destructive } = impact
  const { destination, merge } = change
  const remove = !destination && !change.result
  const root = useRootNavigation()
  const tabs = useTrainingTabs()
  const focused = useIsFocused()
  const reason = review.blocked()
  const action = () => {
    if (merge) return destructive ? 'rename.loss' : 'rename.merge'
    if (destructive) return 'impact.apply'
    if (destination) return 'rename.rename'
    if (!remove) return 'action.save'
    if (!impact.occurrences) return 'movement.remove'
    return impact.removedSettings ? 'impact.remove' : 'impact.forget'
  }
  const confirm = () => {
    const response = attempt(review.confirm)
    if (!response.ok) return Alert.alert(t('alert.workoutSaveFailed'))
    if (!response.value) return Alert.alert(t('impact.' + (review.blocked() ?? 'changed')))
    finish()
  }
  return (
    <Modal visible={focused} onRequestClose={cancel} animationType="slide">
      <SafeAreaView className="flex-1 bg-surface-app">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="p-4 gap-3">
          <Text accessibilityRole="header" className="text-2xl font-bold text-content-primary">
            {t('impact.review')}
          </Text>
          <Text className="text-xl font-semibold text-content-primary">{destination ? change.source + ' → ' + destination : change.source}</Text>
          {!!review.steps && <Text className="text-base text-content-primary">{t('backup.programSteps', { count: review.steps })}</Text>}
          {destination && (
            <>
              <Text className="text-base text-content-primary">{t('rename.counts', { count: impact.occurrences, ...impact.counts })}</Text>
              <Text className="text-base text-content-primary">{t(merge ? 'rename.combine' : 'rename.move')}</Text>
            </>
          )}
          {reason ? (
            <View className="gap-3">
              <Text accessibilityRole="alert" className="text-lg text-content-primary">
                {t('impact.' + reason)}
              </Text>
              {reason === 'running' && running && (
                <>
                  <Text className="text-base text-content-primary">
                    {[running.session, running.title, '#' + running.number].filter(Boolean).join(' · ')}
                  </Text>
                  <ActionButton
                    rounded
                    icon="arrow-forward"
                    title={t('impact.go')}
                    onPress={() => {
                      cancel()
                      const { sessionID, exerciseID, setID } = running
                      if (tabs) tabs.navigate('Sessions', { screen: 'SetTimer', params: { sessionID, exerciseID, setID }, initial: false })
                      else
                        root.navigate(
                          'Training',
                          { screen: 'Sessions', params: { screen: 'SetTimer', params: { sessionID, exerciseID, setID }, initial: false } },
                          { pop: true },
                        )
                    }}
                  />
                </>
              )}
            </View>
          ) : (
            <>
              {remove && <Text className="text-base text-content-primary">{t(impact.occurrences ? 'impact.persist' : 'impact.deleted')}</Text>}
              {!!recorded && (!remove || impact.removedSettings) && (
                <Text className="text-base text-content-primary">
                  {t('impact.history')} · {recorded}
                  {'\n'}
                  {t('impact.recalculate')}
                </Text>
              )}
              {impact.removedMuscles && !!recorded && <Text className="text-base text-content-primary">{t('impact.noMuscles')}</Text>}
              <ImpactList impact={impact} />
              {(merge || destructive || remove) && <Text className="text-base text-content-primary">{t('impact.loss')}</Text>}
              <ActionButton
                rounded
                icon="archive-outline"
                title={t('impact.backup')}
                tone="secondary"
                onPress={() => root.navigate('Export', { initial: ['programs', 'exerciseData', 'sessions', 'templates'] })}
              />
            </>
          )}
        </ScrollView>
        <View className="px-4 pb-2 gap-2">
          <ActionButton rounded icon="close" title={t('action.cancel')} tone="secondary" onPress={cancel} />
          {!reason && (
            <ActionButton
              rounded
              icon={merge ? 'git-merge-outline' : remove ? 'trash-outline' : 'checkmark'}
              title={t(action())}
              tone={destructive || remove || merge ? 'destructive' : 'primary'}
              onPress={confirm}
            />
          )}
        </View>
      </SafeAreaView>
    </Modal>
  )
}
