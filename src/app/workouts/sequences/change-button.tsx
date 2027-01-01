import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Text } from 'react-native'

import { CheckRow } from '../check-row'

import { ActionButton } from '@/shared/components/action-button'
import { DeleteButton } from '@/shared/components/delete-button'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { changeMembership, type IRemoval } from '@/shared/sequences'
import type { ISessionProps } from '@/shared/types'

interface IProps {
  workout?: ISessionProps
  remove: IRemoval
  title: string
  onConfirm: (dissolve: string[]) => void
  fillRow?: boolean
}
export const ChangeButton = ({ workout, remove, title, onConfirm, fillRow }: IProps) => {
  const { t } = useTranslation()
  const [shown, show] = useState(false)
  const [drop, choose] = useState<string[]>([])
  const answered = useRef(false)
  const change = workout && changeMembership(workout, remove)
  if (!change?.affected.length && !remove.end) return <DeleteButton fillRow={fillRow} title={title} onConfirm={() => onConfirm([])} />
  return (
    <>
      <ActionButton
        icon={remove.end ? 'stop-outline' : 'trash-outline'}
        title={title}
        tone="danger"
        fillRow={fillRow}
        rounded={!!remove.end}
        onPress={() => {
          answered.current = false
          choose([])
          show(true)
        }}
      />
      {shown && (
        <DetailsSheet title={title} close={() => show(false)}>
          <Text className="text-base text-content-primary">{t(remove.end ? 'sequence.groupHint' : 'sequence.changes')}</Text>
          {change?.affected.map((s, i) => (
            <Text key={i} className="text-base text-content-primary">
              {s}
            </Text>
          ))}
          {change?.singles.map((g) => (
            <CheckRow
              key={g.id}
              checked={!drop.includes(g.id)}
              label={t('sequence.keep') + ' · ' + g.title}
              toggle={() => choose(drop.includes(g.id) ? drop.filter((id) => id !== g.id) : [...drop, g.id])}
            />
          ))}
          <ActionButton
            rounded
            icon={remove.end ? 'stop-outline' : 'trash-outline'}
            title={title}
            tone="destructive"
            onPress={() => {
              if (answered.current) return
              answered.current = true
              show(false)
              onConfirm(drop)
            }}
          />
        </DetailsSheet>
      )}
    </>
  )
}
