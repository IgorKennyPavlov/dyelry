import { type StaticScreenProps } from '@react-navigation/native'
import type { ComponentRef } from 'react'
import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, ScrollView, Pressable, View, type LayoutRectangle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ProgramMenu } from './program-menu'
import { ProgramSummary } from './program-summary'
import { stepOffset } from './step-offset'
import { useProgram, type TProgramParams } from './use-program'

import { useRootNavigation } from '@/app/use-root-navigation'
import { Choice } from '@/app/workouts/choice'
import { ActionIcon } from '@/shared/components/action-icon'
import { SearchField } from '@/shared/components/search-field'
import { useProgramsStore } from '@/store/programs-store'

export const ProgramSteps = ({ route }: StaticScreenProps<TProgramParams>) => {
  const p = useProgram(route.params)
  const { t } = useTranslation()
  const root = useRootNavigation()
  const [query, search] = useState('')
  const [filter, select] = useState<'allFilter' | 'taken' | 'untaken'>('allFilter')
  const [about, detail] = useState(false)
  const [filters, filtering] = useState(false)
  const [open, show] = useState(false)
  const list = useRef<ComponentRef<typeof ScrollView>>(null)
  const rows = useRef(new Map<number, LayoutRectangle>())
  const viewport = useRef(0)
  const jump = useRef(true)
  const [listKey, resetList] = useState(0)
  if (!p) return null
  const filtered = !!query.trim() || filter !== 'allFilter'
  const visible = p.steps
    .map((step, index) => ({ step, index }))
    .filter(({ step: s, index: i }) => {
      if (filter !== 'allFilter' && s.taken !== (filter === 'taken')) return false
      return [String(i + 1), s.title, ...s.exercises.map((e) => e.title)].some((v) => v.toLowerCase().includes(query.trim().toLowerCase()))
    })
  const scroll = () => {
    if (!jump.current || filtered) return
    if (!viewport.current || !rows.current.has(p.steps.length - 1)) return
    if (p.next === null) list.current?.scrollToEnd({ animated: false })
    else {
      const y = stepOffset(rows.current, p.next, viewport.current)
      if (y === undefined) return
      list.current?.scrollTo({ y, animated: false })
    }
    jump.current = false
  }
  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <View className="flex-row items-center px-4 gap-3">
        <Text className="flex-1 font-bold text-lg text-content-primary">{p.title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('program.options')}
          className="w-12 h-12 items-center justify-center"
          onPress={() => show(true)}
        >
          <ActionIcon name="ellipsis-horizontal" size={25} />
        </Pressable>
      </View>
      <ScrollView
        key={listKey}
        ref={list}
        onLayout={(event) => {
          viewport.current = event.nativeEvent.layout.height
          scroll()
        }}
        onContentSizeChange={scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="px-4 pb-5 gap-3"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: about }}
          className="min-h-[48px] flex-row items-center gap-3"
          onPress={() => detail(!about)}
        >
          <View className="flex-1">
            <ProgramSummary program={p} hideTitle compact={!about} />
          </View>
          <ActionIcon name={about ? 'chevron-up' : 'chevron-down'} size={20} />
        </Pressable>
        <SearchField
          label={t('program.stepsSearch')}
          placeholder={t('program.find')}
          action={
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: filters }}
              accessibilityLabel={t('program.filter') + ', ' + t('program.' + filter)}
              className="items-center justify-center min-w-[48px] rounded-xl bg-action-secondary px-2"
              onPress={() => filtering(!filters)}
            >
              <ActionIcon name="options-outline" size={24} />
              {filter !== 'allFilter' && <Text className="text-content-primary">{t('program.' + filter)}</Text>}
            </Pressable>
          }
          value={query}
          onChange={search}
        />
        {filters && (
          <Choice
            choices={['allFilter', 'taken', 'untaken'] as const}
            value={filter}
            text={(k) => t('program.' + k)}
            label={t('program.filter')}
            onChange={(v) => {
              select(v)
              filtering(false)
            }}
          />
        )}
        {!visible.length && <Text className="text-base text-content-primary">{t('program.none')}</Text>}
        {visible.map(({ step: s, index: i }) => (
          <View
            key={s.id}
            onLayout={(event) => {
              if (filtered) return
              rows.current.set(i, event.nativeEvent.layout)
              if (i === p.steps.length - 1 || i === p.next) scroll()
            }}
          >
            <View
              className={
                p.next === i ? 'rounded-2xl p-2 border-2 border-field-checked bg-surface-autocomplete' : 'rounded-2xl p-2 border border-outline-field'
              }
            >
              <Pressable
                accessibilityRole="button"
                className="p-2 gap-1"
                onPress={() => root.navigate('ProgramPreview', { ...route.params, stepID: s.id })}
              >
                {p.next === i && <Text className="text-base font-bold text-content-primary">→ {t('program.next')}</Text>}
                <Text className="text-lg font-bold text-content-primary">
                  {i + 1}. {s.title}
                </Text>
                <Text className="text-base text-content-primary">
                  {t('program.exercises', { n: s.exercises.length })} ·{' '}
                  {t('program.sets', { n: s.exercises.reduce((sum, e) => sum + e.sets.length, 0) })}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={t('program.taken') + ', ' + (i + 1) + '. ' + s.title}
                accessibilityState={{ checked: s.taken }}
                className="flex-row gap-2 items-center px-2 min-h-[48px]"
                onPress={() =>
                  useProgramsStore.getState().update(p, { ...p, steps: p.steps.map((step) => (step === s ? { ...s, taken: !s.taken } : step)) })
                }
              >
                <ActionIcon name={s.taken ? 'checkbox' : 'square-outline'} size={23} />
                <Text className="text-base text-content-primary">{t('program.taken')}</Text>
              </Pressable>
            </View>
            {!filtered && s.restDaysAfter !== undefined && i < p.steps.length - 1 && (
              <Text className="text-base text-center pt-3 text-content-primary">{t('program.rest', { n: s.restDaysAfter })}</Text>
            )}
          </View>
        ))}
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        className="px-3 bg-action-secondary justify-center min-h-[52px]"
        onPress={() => {
          jump.current = true
          if (filtered) {
            // Remount after search so the focused field cannot pull the restored list back to the top.
            rows.current.clear()
            viewport.current = 0
            resetList((key) => key + 1)
            search('')
            select('allFilter')
          } else scroll()
        }}
      >
        <Text className="text-base font-bold text-center text-content-primary">
          {p.next === null ? t('program.end') : t('program.jump') + ' · ' + (p.next + 1)}
        </Text>
      </Pressable>
      {open && <ProgramMenu program={p} close={() => show(false)} />}
    </SafeAreaView>
  )
}
