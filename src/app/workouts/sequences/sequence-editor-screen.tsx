import type { StaticScreenProps } from '@react-navigation/native'
import { useStore } from '@tanstack/react-form'
import { uuid } from 'expo-modules-core'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, Text, View } from 'react-native'

import { CheckRow } from '../check-row'
import { Choice } from '../choice'
import { PrescriptionText } from '../prescription-text'
import { useWorkoutNavigation } from '../use-workout-navigation'

import { useScreenTitle } from '@/app/use-screen-title'
import { ActionButton } from '@/shared/components/action-button'
import { ActionIcon } from '@/shared/components/action-icon'
import { DeleteButton } from '@/shared/components/delete-button'
import { Input } from '@/shared/components/forms/input'
import { SidesReadable } from '@/shared/constants'
import { useEditorDraft } from '@/shared/hooks/use-editor-draft'
import { compact, keyOf, listedSets, sequenceSchema, validSequences, type TPosition, type TSequence } from '@/shared/sequences'
import { useTemplatesStore } from '@/store/templates-store'

type TParams = { sessionID: string; sequenceID?: string }

const modes = ['order', 'results', 'groups'] as const

export const SequenceEditorScreen = ({ route }: StaticScreenProps<TParams>) => {
  const { sessionID, sequenceID } = route.params
  const { templates, editSession } = useTemplatesStore()
  const workout = templates.find((item) => item.id === sessionID)
  const all = workout?.sequences ?? []
  const other = all.filter((seq) => seq.id !== sequenceID)
  const current = all.find((seq) => seq.id === sequenceID)

  const { t } = useTranslation()
  const navigation = useWorkoutNavigation()
  const [id] = useState(() => sequenceID ?? uuid.v4())

  const label = (key: string) => t('sequence.' + key)

  useScreenTitle(label(sequenceID ? 'edit' : 'new'))

  const [mode, select] = useState<(typeof modes)[number]>('order')
  const taken = new Set(other.flatMap((seq) => seq.order.map(keyOf)))
  const rows = workout ? listedSets(workout).filter((row) => !taken.has(keyOf(row))) : []

  const initial: TSequence = current ?? {
    id,
    title: label('named') + ' ' + (all.length + 1),
    order: rows.map(({ exerciseID, setID }) => ({ exerciseID, setID, entry: true, groups: [] })),
    groups: [],
  }

  const { form, closeAfterWrite } = useEditorDraft({ sequence: initial, name: '', checked: [] as string[] }, () => rows.map((r) => r.exercise.title))
  const { sequence: seq, checked, name } = useStore(form.store, (s) => s.values)
  const { order, groups } = seq

  const replace = (sequence: TSequence) => form.setFieldValue('sequence', sequence)
  const update = (list: TPosition[]) => replace({ ...seq, order: list })

  const move = (index: number, delta: number) => {
    const list = order.slice()
    list.splice(index + delta, 0, ...list.splice(index, 1))
    update(list)
  }

  const addGroup = () => {
    const key = uuid.v4()
    const draft: TSequence = {
      ...seq,
      groups: [...groups, { id: key, title: name.trim(), kind: 'custom' }],
      order: order.map((p) => (checked.includes(keyOf(p)) ? { ...p, groups: [...p.groups, key] } : p)),
    }
    if (!name.trim() || !checked.length || !validSequences({ ...workout, sequences: [compact(draft, draft.order)] })) return alert(label('invalid'))

    replace(draft)
    form.setFieldValue('name', '')
    form.setFieldValue('checked', [])
  }

  const write = (sequences: TSequence[]) => {
    if (!workout || !validSequences({ ...workout, sequences })) return alert(label('invalid'))
    if (editSession(sessionID, { sequences }) === 'success') closeAfterWrite(navigation.goBack)
  }

  const save = () => {
    const result = sequenceSchema.safeParse(compact(seq, order))
    if (!result.success) return alert(label('invalid'))

    write(current ? all.map((s) => (s.id === id ? result.data : s)) : [...other, result.data])
  }

  const listed = new Set(order.map(keyOf))

  const choices =
    mode === 'order'
      ? [...order, ...rows.filter((r) => !listed.has(keyOf(r))).map(({ exerciseID, setID }) => ({ exerciseID, setID, groups: [], entry: true }))]
      : order

  return (
    <>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="p-4 gap-4">
        <Input form={form} name="sequence.title" label={label('name')} />
        <Choice label={label('edit')} choices={modes} value={mode} onChange={select} text={label} />
        <Text className="text-base text-content-primary">
          {label(mode === 'order' ? 'explainOrder' : mode === 'results' ? 'explainResults' : 'explainGroups')}
        </Text>

        {mode === 'groups' &&
          groups.map((g) => (
            <View key={g.id} className="border-b border-outline-row py-1 gap-1">
              <Text className="font-semibold text-base text-content-primary">
                {g.title} · {order.flatMap((p, i) => (p.groups.includes(g.id) ? [i + 1] : [])).join(', ')}
              </Text>
              <ActionButton icon="ungroup" title={label('dissolve')} rounded tone="secondary" onPress={() => replace(compact(seq, order, [g.id]))} />
            </View>
          ))}

        {!choices.length && <Text className="text-base text-content-primary">{label('empty')}</Text>}

        {choices.map((p, i) => {
          const k = keyOf(p),
            row = rows.find((r) => keyOf(r) === k)
          if (!row) return null

          const included = listed.has(k)
          const last = i === order.length - 1

          const title =
            (included ? i + 1 + '. ' : '') +
            row.exercise.title +
            ' #' +
            row.number +
            (row.set.side ? ' · ' + t(SidesReadable.get(row.set.side)!) : '')

          const toggle = () => {
            if (mode === 'groups') form.setFieldValue('checked', checked.includes(k) ? checked.filter((v) => v !== k) : [...checked, k])
            else if (mode === 'results') update(order.map((item, index) => (index === i ? { ...item, entry: !item.entry } : item)))
            else {
              update(included ? order.filter((item) => keyOf(item) !== k) : [...order, p])
              form.setFieldValue(
                'checked',
                checked.filter((v) => v !== k),
              )
            }
          }

          const arrow = (delta: number, disabled: boolean) => (
            <Pressable
              className="min-w-[48px] min-h-[48px] items-center justify-center rounded-xl bg-action-secondary"
              accessibilityRole="button"
              accessibilityLabel={label(delta === 1 ? 'down' : 'up') + ', ' + title}
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={() => move(i, delta)}
            >
              <ActionIcon
                name={delta === 1 ? 'moveDown' : 'moveUp'}
                size={22}
                className={disabled ? '!text-action-unavailable' : '!text-content-primary'}
              />
            </Pressable>
          )

          return (
            <View key={k} className="border-t border-outline-row pt-2">
              <View className="flex-row items-center gap-1">
                <CheckRow
                  label={title}
                  toggle={toggle}
                  checked={mode === 'order' ? included : mode === 'groups' ? checked.includes(k) : last || p.entry}
                  disabled={mode === 'results' && last}
                />
                {mode === 'order' && included && (
                  <>
                    {arrow(-1, i === 0)}
                    {arrow(1, last)}
                  </>
                )}
              </View>

              <PrescriptionText value={row.set.prescription} />
            </View>
          )
        })}

        {mode === 'groups' && (
          <>
            <Input name="name" form={form} label={label('group')} />
            <ActionButton
              rounded
              tone="secondary"
              icon="add"
              title={label('groupAdd')}
              onPress={addGroup}
              disabled={!checked.length || !name.trim()}
            />
          </>
        )}

        {current && <DeleteButton rounded title={label('delete')} onConfirm={() => write(other)} />}
      </ScrollView>
      <ActionButton title={t('action.save')} icon="confirm" disabled={!order.length} onPress={save} />
    </>
  )
}
