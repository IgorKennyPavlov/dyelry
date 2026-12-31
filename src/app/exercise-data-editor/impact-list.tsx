import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, TextInput, View } from 'react-native'

import { loadFormula } from '@/shared/body-load'
import { SidesReadable } from '@/shared/constants'
import { losing, type TConsequence, type TMovementImpact } from '@/shared/movement-impact'
import { formClasses } from '@/shared/styles/form-common-styles'

interface IImpactProps {
  impact: TMovementImpact
}
const actions: TConsequence[] = ['removeReps', 'removeSide', 'convert', 'missingReps', 'missingSide']

export const ImpactList = ({ impact }: IImpactProps) => {
  const { t, i18n } = useTranslation()
  const [selected, setSelected] = useState<TConsequence>()
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const filters = impact.affected.filter((r) => selected && r.effects.includes(selected))
  const groups = new Map<string, string[]>()
  filters.forEach((row) => {
    const set = row.original
    const displayDate = row.date?.toLocaleDateString(i18n.language) ?? ''
    if (!displayDate.includes(date.trim())) return
    const heading = [t('backup.' + row.collection), displayDate, row.session || row.sessionID].filter(Boolean).join(' · ')
    const name = JSON.stringify([row.collection, row.sessionID, heading])
    const info = [
      '#' + row.number,
      row.title,
      set.side && t(SidesReadable.get(set.side)!),
      typeof set.reps === 'number' && t('label.reps') + ' ' + set.reps,
      typeof set.weight === 'number' && t('workout.kg', { value: set.weight }),
      set.bodyLoad && typeof row.rate === 'number' && loadFormula(set.bodyLoad, row.rate, i18n.language),
      row.weight !== undefined && '→ ' + t('workout.kg', { value: Number(row.weight.toPrecision(10)) }),
    ]
      .filter(Boolean)
      .join(' · ')
    if (!(heading + ' ' + info).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) return
    const lines = groups.get(name) ?? [heading]
    lines.push(info)
    groups.set(name, lines)
  })
  const negative = impact.affected.some((e) => e.weight !== undefined && e.weight < 0)
  return (
    <View className="gap-2">
      {actions.map((action) => {
        const count = impact.affected.filter((r) => r.effects.includes(action)).length
        if (!count) return null
        const expanded = selected === action
        return (
          <View key={action} className="rounded-xl border border-outline-field">
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityHint={t('impact.results')}
              className="flex-row gap-2 min-h-[52px] px-3 py-2 items-center"
              onPress={() => {
                setQuery('')
                setDate('')
                setSelected(expanded ? undefined : action)
              }}
            >
              <Text className={'text-base font-semibold flex-1 ' + (losing(action) ? 'text-action-danger' : 'text-content-primary')}>
                {t('impact.' + action)}
              </Text>
              <Text className="text-lg font-bold text-content-primary">
                {count} {expanded ? '▴' : '▾'}
              </Text>
            </Pressable>
            {expanded && (
              <View className="p-3 gap-2">
                {count > 10 && (
                  <>
                    <Text className="text-base text-content-primary">{t('impact.filter')}</Text>
                    <TextInput
                      accessibilityLabel={t('impact.filter')}
                      className={formClasses.field + ' text-base text-content-primary'}
                      value={query}
                      onChangeText={setQuery}
                    />
                    <Text className="text-base text-content-primary">{t('impact.date')}</Text>
                    <TextInput
                      accessibilityLabel={t('impact.date')}
                      className={formClasses.field + ' text-base text-content-primary'}
                      value={date}
                      onChangeText={setDate}
                    />
                  </>
                )}
                {!groups.size && <Text className="text-base text-content-primary">{t('library.none')}</Text>}
                {Array.from(groups, ([key, [heading, ...lines]]) => (
                  <View key={key}>
                    <Text className="font-bold text-base text-content-primary">{heading}</Text>
                    <Text className="text-base text-content-primary">{lines.join('\n')}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )
      })}
      {negative && <Text className="text-base text-action-danger">{t('bodyweight.conversionWarning')}</Text>}
      {impact.unavailable && <Text className="text-base text-action-danger">{t('impact.unavailable')}</Text>}
    </View>
  )
}
