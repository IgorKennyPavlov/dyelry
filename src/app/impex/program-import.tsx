import { useForm, useStore } from '@tanstack/react-form'
import { uuid } from 'expo-modules-core'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, ScrollView, Text, View, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { DefinitionSummary } from '@/app/exercise-data-editor/definition-summary'
import { ImpactList } from '@/app/exercise-data-editor/impact-list'
import { ProgramSummary } from '@/app/library/programs/program-summary'
import { StepPlan } from '@/app/library/programs/step-plan'
import { useRootNavigation } from '@/app/use-root-navigation'
import { attempt } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { DestructiveDialog } from '@/shared/components/destructive-dialog'
import { DrawerTrigger } from '@/shared/components/drawer-trigger'
import { Input } from '@/shared/components/forms/input'
import { localProgram } from '@/shared/programs/program'
import type { IProgramPreview } from '@/store/file-system'
import { prepareProgram } from '@/store/program-actions'
import { useUsersStore, getActiveUsername } from '@/store/users-store'

interface IProps {
  preview: IProgramPreview
}
export const ProgramImport = ({ preview }: IProps) => {
  const { t } = useTranslation()
  const root = useRootNavigation()
  const user = useUsersStore(getActiveUsername)
  const [plan] = useState(() => prepareProgram(preview.id, localProgram(preview.program, uuid.v4)))
  const { program, rows, title } = plan.comparison
  const [expand, setExpand] = useState<string>()
  const [confirm, setConfirm] = useState(false)
  const form = useForm({ defaultValues: { decisions: rows.map((r) => r.initial) } })
  const choices = useStore(form.store, (s) => s.values.decisions)
  const { impacts, errors, blocked, save } = plan.review(choices)
  const reason = blocked()
  const destructive = impacts.some((i) => i.destructive)
  const apply = () => {
    setConfirm(false)
    if (!attempt(save).ok) return Alert.alert(t('alert.workoutSaveFailed'), t('impact.' + (blocked() ?? 'changed')))
    root.goBack()
    Alert.alert(t('program.added'), title)
  }
  const action = t(title === program.title ? 'program.import' : 'program.copy')
  return (
    <SafeAreaView edges={['bottom']} className="flex-1">
      <ScrollView contentContainerClassName="p-4 gap-4" keyboardShouldPersistTaps="handled">
        <Text className="text-base text-content-primary">
          {preview.filename} → {user}
        </Text>
        <ProgramSummary program={program} />
        {title !== program.title && (
          <Text className="text-lg font-bold text-content-primary">
            {action} · {title}
          </Text>
        )}
        {program.steps.map((s, i) => (
          <View key={s.id} className="rounded-xl border border-outline-field">
            <DrawerTrigger expanded={expand === s.id} onPress={() => setExpand(expand === s.id ? undefined : s.id)}>
              <Text className="flex-1 text-lg font-semibold text-content-primary">
                {i + 1}. {s.title}
              </Text>
            </DrawerTrigger>
            {expand === s.id && (
              <View className="px-[12px] pb-2">
                <StepPlan step={s} />
              </View>
            )}
          </View>
        ))}
        {!!rows.length && (
          <Text accessibilityRole="header" className="text-xl font-bold text-content-primary">
            {t('program.settings')}
          </Text>
        )}
        {rows.map((r, i) => {
          const choice = choices[i].choice
          const impact = impacts.find((a) => a.change.source === r.name)
          return (
            <View key={r.name} className="gap-2 border-t pt-3 border-outline-field">
              <Text className="text-lg font-bold text-content-primary">{r.name}</Text>
              {r.local && <DefinitionSummary title={t('program.local')} settings={r.local} />}
              <DefinitionSummary title={t(r.local ? 'program.incoming' : 'program.new')} settings={r.author} />
              {r.local && (
                <>
                  <Text className="text-base text-content-primary">{t(r.blocking ? 'program.required' : 'program.reporting')}</Text>
                  {(['mine', 'author', 'both'] as const).map((key) => (
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityState={{ checked: choice === key, disabled: key === 'mine' && !r.canKeep }}
                      disabled={key === 'mine' && !r.canKeep}
                      className="min-h-[48px] justify-center px-3 rounded-xl bg-action-secondary"
                      key={key}
                      onPress={() => form.setFieldValue(`decisions[${i}].choice`, key)}
                    >
                      <Text
                        className={
                          key === 'mine' && !r.canKeep ? 'text-base text-action-unavailable' : 'text-base font-semibold text-content-primary'
                        }
                      >
                        {choice === key ? '●  ' : '○  '}
                        {t('program.' + key)}
                      </Text>
                    </Pressable>
                  ))}
                  {choice === 'both' && <Input form={form} name={`decisions[${i}].name`} label={t('label.title')} required />}
                  {errors.has(i) && (
                    <Text accessibilityRole="alert" className="text-base text-action-danger">
                      {t(choice ? 'program.unique' : 'program.choose')}
                    </Text>
                  )}
                </>
              )}
              {impact && (
                <>
                  {!!impact.recorded && (
                    <Text className="text-base text-content-primary">
                      {t('impact.history')} · {impact.recorded}
                      {'\n'}
                      {t('impact.recalculate')}
                    </Text>
                  )}
                  <ImpactList impact={impact} />
                </>
              )}
            </View>
          )
        })}
        {impacts.some((i) => i.recorded || i.affected.length) && (
          <ActionButton
            rounded
            tone="secondary"
            icon="archive-outline"
            title={t('impact.backup')}
            onPress={() => root.navigate('Export', { initial: ['programs', 'exerciseData', 'sessions', 'templates'] })}
          />
        )}
        {destructive && <Text className="text-base text-content-primary">{t('impact.loss')}</Text>}
        {reason && (
          <Text accessibilityRole="alert" className="text-base text-action-danger">
            {t('impact.' + reason)}
          </Text>
        )}
        <ActionButton
          rounded
          disabled={!!errors.size || !!reason}
          icon="download-outline"
          title={action}
          onPress={() => (destructive ? setConfirm(true) : apply())}
        />
        <ActionButton tone="secondary" rounded icon="close" title={t('action.cancel')} onPress={() => root.goBack()} />
      </ScrollView>
      {confirm && (
        <DestructiveDialog
          icon="warning-outline"
          title={t('impact.review')}
          message={t('impact.loss')}
          action={t('impact.apply')}
          onCancel={() => setConfirm(false)}
          onConfirm={apply}
        />
      )}
    </SafeAreaView>
  )
}
