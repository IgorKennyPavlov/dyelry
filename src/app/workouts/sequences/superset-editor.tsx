import type { StaticScreenProps } from '@react-navigation/native'
import { useStore } from '@tanstack/react-form'
import { uuid } from 'expo-modules-core'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { StageSheet } from './stage-sheet'
import { Stages } from './stages'
import { addSuperset, type TRoundDraft } from './superset'
import { PrescriptionText } from '../prescription-text'
import { useWorkoutNavigation } from '../use-workout-navigation'

import { useMovementNames } from '@/app/use-movement-names'
import { useScreenTitle } from '@/app/use-screen-title'
import { attempt } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { EditorScrollView } from '@/shared/components/forms/editor-scroll-view'
import { Input } from '@/shared/components/forms/input'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { configuration } from '@/shared/movements'
import type { TPrescription } from '@/shared/prescription'
import { useExerciseDataStore } from '@/store/exercise-data-store'
import { useTemplatesStore } from '@/store/templates-store'
type TParams = { sessionID: string }
const blank = (drop = false): TRoundDraft => ({ title: '', targets: drop ? [{}, {}, {}] : [{}] })
export const SupersetEditor = ({ route }: StaticScreenProps<TParams>) => {
  const { sessionID } = route.params
  const { t } = useTranslation()
  useScreenTitle(t('superset.add'))
  const navigation = useWorkoutNavigation()
  const { templates, editSession } = useTemplatesStore()
  const workout = templates.find((w) => w.id === sessionID)
  const settings = useExerciseDataStore((s) => s.exerciseData)
  const names = useMovementNames()
  const [editing, select] = useState<number>()
  const { form, closeAfterWrite } = useEditorDraft({ title: t('superset.title'), rounds: '2', rows: [blank(), blank()] }, (values) =>
    values.rows.map((row) => row.title.trim()),
  )
  const { title, rounds, rows } = useStore(form.store, (s) => s.values)
  const active = editing === undefined ? undefined : rows[editing]
  const update = (i: number, targets: TPrescription[]) =>
    form.setFieldValue(
      'rows',
      rows.map((row, n) => (n === i ? { ...row, targets } : row)),
    )
  const save = () => {
    if (!workout) return
    const next = attempt(() => addSuperset(workout, { title, rounds: Number(rounds), rows }, settings, uuid.v4, t('drop.title')))
    if (!next.ok) return alert(t('superset.invalid'))
    if (editSession(sessionID, next.value) === 'success') closeAfterWrite(navigation.goBack)
  }
  return (
    <>
      <EditorScrollView>
        <View className="gap-4 pt-3 pb-4">
          <Input form={form} name="title" label={t('sequence.group')} />
          <Input form={form} name="rounds" label={t('superset.rounds')} inputMode="numeric" />
          <Text className="text-base text-content-primary">{t('superset.help')}</Text>
          {rows.map((row, i) => {
            const drop = row.targets.length > 1
            return (
              <View className="gap-2 border-t border-outline-row pt-3" key={i} style={{ zIndex: rows.length - i }}>
                <Input name={'rows[' + i + '].title'} form={form} autocomplete={names} label={t('superset.movement') + ' ' + (i + 1)} />
                <View className="flex-row flex-wrap gap-2">
                  <ActionButton
                    rounded
                    title={drop ? t('drop.title') + ' · ' + row.targets.length : t('plan.title')}
                    disabled={!row.title.trim()}
                    tone="secondary"
                    onPress={() => select(editing === i ? undefined : i)}
                  />
                  {rows.length > 2 && (
                    <ActionButton
                      rounded
                      title={t('superset.remove')}
                      tone="danger"
                      onPress={() => {
                        select(undefined)
                        form.setFieldValue(
                          'rows',
                          rows.filter((_, ix) => ix !== i),
                        )
                      }}
                    />
                  )}
                </View>
                {!drop && Object.keys(row.targets[0]).length > 0 && <PrescriptionText value={row.targets[0]} />}
                {drop && editing === i && (
                  <Stages stages={row.targets} settings={configuration(settings, row.title.trim())} side={false} update={(next) => update(i, next)} />
                )}
              </View>
            )
          })}
          {active && editing !== undefined && active.targets.length === 1 && (
            <StageSheet
              title={active.title}
              settings={configuration(settings, active.title.trim())}
              side={false}
              value={active.targets[0]}
              save={(v) => {
                update(editing, [v])
                select(undefined)
              }}
              close={() => select(undefined)}
            />
          )}
          <ActionButton
            rounded
            icon="add"
            title={t('superset.row')}
            tone="secondary"
            onPress={() => form.setFieldValue('rows', [...rows, blank()])}
          />
          <ActionButton
            rounded
            icon="add"
            title={t('drop.add')}
            tone="secondary"
            onPress={() => form.setFieldValue('rows', [...rows, blank(true)])}
          />
        </View>
      </EditorScrollView>
      <ActionButton icon="checkmark" title={t('action.save')} onPress={save} />
    </>
  )
}
