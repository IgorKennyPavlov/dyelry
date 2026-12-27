import { z } from 'zod'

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

export const decodeIndex = (text: string) => {
  const data = JSON.parse(text)
  const { state } = usersSchema.parse(data)
  const weeklyTargets: unknown = data.state.weeklyTargets
  return { users: USERS in state ? state[USERS] : {}, weeklyTargets }
}

export const decodeUsers = (text: string) => decodeIndex(text).users
export const encodeUsers = (users: TUsers, weeklyTargets?: unknown) => JSON.stringify({ state: { [USERS]: users, weeklyTargets }, version: 0 })
