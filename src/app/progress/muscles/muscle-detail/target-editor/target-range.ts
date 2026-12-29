import type { TMetric } from '@/app/progress/report/metric'
import { rangeSchema } from '@/store/weekly-targets'

const whole = (input: string) => (/^\d+$/.test(input) ? Number(input) : NaN)
const bound = (metric: TMetric, main: string, seconds: string) => {
  if (metric !== 'tension') return whole(main)
  if (!main && !seconds) return NaN
  const remainder = whole(seconds || '0')
  return remainder < 60 ? whole(main || '0') * 60 + remainder : NaN
}
export const parseTarget = (metric: TMetric, low: string, high: string, lowSeconds = '', highSeconds = '') =>
  rangeSchema.safeParse([bound(metric, low, lowSeconds), bound(metric, high, highSeconds)])
