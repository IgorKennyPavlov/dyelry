import { z } from 'zod'

import { parseUniqueJson } from './store-json'
import { USERS } from '../keys'

export type TUsers = Record<string, boolean>

const users = z.custom<TUsers>(
  (value) => value !== null && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every((user) => typeof user === 'boolean'),
  'Expected a map of profile names to booleans',
)
const usersSchema = z.object({
  version: z.literal(0),
  state: z.union([z.object({ [USERS]: users }), z.strictObject({})]),
})

export const decodeUsers = (text: string): TUsers => {
  const { state } = usersSchema.parse(parseUniqueJson(text))
  return USERS in state ? state[USERS] : {}
}

export const encodeUsers = (users: TUsers) => JSON.stringify({ state: { [USERS]: users }, version: 0 })
