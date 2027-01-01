import { expect, test } from 'bun:test'
import { createInstance } from 'i18next'

import type { IMuscleSummary } from '@/app/progress/muscles/muscle-summary'
import { summarizeMuscles } from '@/app/progress/muscles/muscle-summary'
import { metricValue, muscleRows } from '@/app/progress/report/metric'
import { getReport } from '@/app/progress/report/workload'
import { MusclesReadable, type TMuscle } from '@/shared/constants'
import en from '@/shared/i18n/en-US.json'
import ru from '@/shared/i18n/ru-RU.json'

const i18n = createInstance()
await i18n.init({ lng: 'en', resources: { en: { translation: en }, ru: { translation: ru } } })
const t = i18n.getFixedT('en')

test('formats equal and missing sides, zero and unbounded minutes', () => {
  const work: IMuscleSummary['total'] = { sets: 9.1, exposure: [0, 0], volume: [null, null], tension: [3659.9, 0] }
  expect(metricValue(work, 'tension', 'en', t)).toBe('L 61:00 · R 0:00 min:sec')
  expect(metricValue({ ...work, tension: [60, null] }, 'tension', 'en', t)).toBe('L 1:00 · R Unavailable min:sec')
  expect(metricValue(work, 'volume', 'en', t)).toBe('Unavailable')
  expect(metricValue({ ...work, volume: [0, 0] }, 'volume', 'en', t)).toBe('0 kg·reps')
})

test('search finds the last muscle by localized name and retains its ID', () => {
  const summaries = summarizeMuscles(getReport([], {}), undefined)
  const name = (id: TMuscle) => i18n.getFixedT('ru')(MusclesReadable.get(id) ?? '')
  const rows = muscleRows(summaries, name, '', 'ru')
  expect(rows).toHaveLength(19)
  expect(muscleRows(summaries, name, rows[18].name.toUpperCase(), 'ru')).toContainEqual(rows[18])
  expect(muscleRows(summaries, name, 'xyz', 'ru')).toEqual([])
})
