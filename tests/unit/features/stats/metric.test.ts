import { expect, test } from 'bun:test'
import { createInstance } from 'i18next'

import { metricValue, muscleRows, targetValue } from '@/features/stats/metric'
import type { IMuscleSummary } from '@/features/stats/muscle-summary'
import { summarizeMuscles } from '@/features/stats/muscle-summary'
import { getReport } from '@/features/stats/weekly-stats'
import { MusclesReadable, type TMuscle } from '@/global/constants'
import en from '@/global/i18n/en-US.json'
import ru from '@/global/i18n/ru-RU.json'

const i18n = createInstance()
await i18n.init({ lng: 'en', resources: { en: { translation: en }, ru: { translation: ru } } })
const t = i18n.getFixedT('en')

test('formats equal and missing sides, zero and unbounded minutes', () => {
  const work: IMuscleSummary['total'] = { sets: 9.1, volume: [null, null], tension: [3659.9, 0] }
  expect(metricValue(work, 'tension', 'en', t)).toBe('L 61:00 · R 0:00 min:sec')
  expect(metricValue({ ...work, tension: [60, null] }, 'tension', 'en', t)).toBe('L 1:00 · R Unavailable min:sec')
  expect(metricValue(work, 'volume', 'en', t)).toBe('Unavailable')
  expect(metricValue({ ...work, volume: [0, 0] }, 'volume', 'en', t)).toBe('0 kg·reps')
})

test('target rows match the detail units and show an exact target once', () => {
  expect(targetValue([8, 12], 'sets', 'en', t)).toBe('8 - 12')
  expect(targetValue([1400, 1400], 'volume', 'en', t)).toBe('1,400 kg·reps')
  expect(targetValue([59, 70], 'tension', 'en', t)).toBe('59 - 70 s')
  expect(targetValue([0, 90], 'tension', 'ru', i18n.getFixedT('ru'))).toBe('0 - 90 с')
})

test('search finds the last muscle by localized name and retains its ID', () => {
  const summaries = summarizeMuscles(getReport([], {}), undefined)
  const name = (id: TMuscle) => i18n.getFixedT('ru')(MusclesReadable.get(id) ?? '')
  const rows = muscleRows(summaries, name, '', 'ru')
  expect(rows).toHaveLength(19)
  expect(muscleRows(summaries, name, rows[18].name.toUpperCase(), 'ru')).toContainEqual(rows[18])
  expect(muscleRows(summaries, name, 'xyz', 'ru')).toEqual([])
})
