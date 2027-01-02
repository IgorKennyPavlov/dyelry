import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, Pressable } from 'react-native'

import { DetailsSheet } from '@/shared/components/details-sheet'
import { SearchField } from '@/shared/components/search-field'
import type { ISessionProps } from '@/shared/types'
import { useTemplatesStore } from '@/store/templates-store'

interface IPicker {
  exclude?: string
  select: (t: ISessionProps) => void
  close: () => void
}

export const TemplatePicker = ({ exclude, select, close }: IPicker) => {
  const { t } = useTranslation()
  const [query, search] = useState('')

  const templates = useTemplatesStore((s) => s.templates).filter(
    (item) =>
      item.id !== exclude &&
      [item.title, ...(item.exercises?.map((e) => e.title) ?? [])].some((v) => v?.toLowerCase().includes(query.toLowerCase()) || !query),
  )

  return (
    <DetailsSheet title={t('plan.template')} close={close}>
      <SearchField className="mx-4 my-2" label={t('workout.find')} value={query} onChange={search} />
      {!templates.length && <Text className="text-content-primary text-base">{t('plan.empty')}</Text>}
      {templates.map((item) => (
        <Pressable accessibilityRole="button" key={item.id} className="min-h-[48px] py-3 border-t border-outline-row" onPress={() => select(item)}>
          <Text className="font-bold text-lg text-content-primary">{item.title || t('library.untitled')}</Text>
          <Text className="text-base text-content-primary">{item.exercises?.map((e) => e.title).join(' · ')}</Text>
        </Pressable>
      ))}
    </DetailsSheet>
  )
}
