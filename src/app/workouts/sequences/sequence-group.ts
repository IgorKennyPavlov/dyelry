import { produce } from 'immer'

import { keyOf, type TSequence } from '@/shared/sequences'

export const addSequenceGroup = (sequence: TSequence, selected: string[], title: string, id: string) =>
  produce(sequence, (draft) => {
    draft.groups.push({ id, title, kind: 'custom' })

    const members = draft.order.filter((position) => selected.includes(keyOf(position)))
    members.forEach((position) => position.groups.push(id))
  })
