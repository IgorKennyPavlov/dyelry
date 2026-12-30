import { z } from 'zod'

export const profileId = z.uuidv4().regex(/^[a-f0-9-]+$/)
const profile = z.strictObject({
  id: profileId,
  name: z
    .string()
    .min(1)
    .refine((name) => name.trim() === name),
})
export type TProfile = z.infer<typeof profile>

export const profileIndex = z
  .strictObject({
    version: z.literal(1),
    profiles: z.array(profile),
    activeId: profileId.nullable(),
  })
  .refine(({ profiles, activeId }) => {
    const ids = new Set(profiles.map((p) => p.id))
    return ids.size === profiles.length && new Set(profiles.map((p) => p.name)).size === profiles.length && (activeId === null || ids.has(activeId))
  }, 'Invalid profile index')
export type TProfileIndex = z.infer<typeof profileIndex>
