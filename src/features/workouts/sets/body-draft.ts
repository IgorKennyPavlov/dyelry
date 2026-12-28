import type { TAdjustment, TBodyLoad } from '@/global/body-load'
import { bodyMetricSchema } from '@/global/schemas'

export const readBodyDraft = (kind: TAdjustment, body?: string, amount?: string): TBodyLoad | undefined => {
  const mass = bodyMetricSchema.safeParse(body)
  if (!mass.success) return
  if (kind === 'only') return { kind, body: mass.data }
  const external = bodyMetricSchema.safeParse(amount)
  if (external.success) return { kind, body: mass.data, amount: external.data }
}
