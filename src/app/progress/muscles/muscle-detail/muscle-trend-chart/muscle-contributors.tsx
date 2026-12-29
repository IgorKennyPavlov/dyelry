import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { contributorRows } from './muscle-bars'
import type { IMuscleBucket } from './muscle-trends'

import { SearchField } from '@/shared/components/search-field'

interface IContributorsProps {
  sessions: IMuscleBucket['sessions']
  result: (work: IMuscleBucket['total']) => string
}

export const MuscleContributors = ({ sessions, result }: IContributorsProps) => {
  const {
    t,
    i18n: { language },
  } = useTranslation()
  const [query, setQuery] = useState('')
  const visible = contributorRows(sessions, language, query)
  if (!sessions.length) return null
  return (
    <View className="gap-2">
      {(sessions.length > 10 || !!query) && (
        <SearchField
          placeholder={t('progress.search')}
          label={t('progress.search') + ' - ' + t('progress.sessions')}
          value={query}
          onChange={setQuery}
        />
      )}
      {!visible.length && <Text className="text-content-primary">{t('progress.none')}</Text>}
      {visible.map(({ session, label }) => (
        <Text key={session.id} className="text-content-primary">
          {label} · {result(session)}
        </Text>
      ))}
    </View>
  )
}
