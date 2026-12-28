import { expect, test } from 'bun:test'

import { countLibraryFilters, findExercises, findTemplates } from '@/features/library/catalog'
import { Muscles, TrackingModes } from '@/global/constants'

const templates = Array.from({ length: 100 }, (_, index) => ({
  id: String(index),
  title: 'Same',
  exercises: [{ id: String(index), title: index === 99 ? 'Жим DB' : String(index), sets: index === 99 ? [{ id: 'set' }] : [] }],
}))
const data = {
  'Жим DB': { tensionPercentage: 100, trackingMode: TrackingModes.Time, unilateral: true, loadingDistribution: { Pecs: 60, Tris: 40, Abs: 0 } },
}
const label = (key: string) => (key === 'Tris' ? 'Трицепс' : key)

test('the Library badge counts selected filters independently of search and sorting', () => {
  expect(countLibraryFilters({ query: 'bench', sort: 'name', missing: false })).toBe(0)
  expect(countLibraryFilters({ query: '', muscle: Muscles.Tris, sort: 'sets' })).toBe(1)
  expect(countLibraryFilters({ query: '', missing: true, side: 'bilateral' })).toBe(2)
  expect(countLibraryFilters({ query: 'fly', mode: 'Reps', side: 'bilateral', muscle: Muscles.Pecs, sort: 'recent' })).toBe(3)
})

test('template order and IDs survive filtering duplicate names and clearing', () => {
  const original = JSON.stringify(templates)
  expect(findTemplates(templates, data, { query: 'жИМ db', muscle: Muscles.Tris })[0]?.template.id).toBe('99')
  expect(
    findTemplates(templates, data, { query: 'same', sort: 'sets' })
      .slice(0, 3)
      .map((row) => row.template.id),
  ).toEqual(['99', '0', '1'])
  expect(findTemplates(templates, data, { query: '', muscle: Muscles.Abs })).toHaveLength(1)
  expect(findTemplates(templates, data, { query: '' })).toHaveLength(100)
  expect(JSON.stringify(templates)).toBe(original)
})

test('template-only exercises match each configured share and use exact metadata', () => {
  const sessions = [{ id: 's', exercises: [{ id: 'e', title: 'жим DB' }] }]
  expect(
    findExercises(sessions, templates, data, label, { query: 'ТРИЦ', muscle: Muscles.Pecs, mode: 'Time', side: 'unilateral' }).map(
      (row) => row.title,
    ),
  ).toEqual(['Жим DB'])
  expect(findExercises(sessions, templates, data, label, { query: 'жим', missing: true, mode: 'Reps' }).map((row) => row.title)).toEqual(['жим DB'])
  expect(findExercises([], templates, data, label, { query: '' })).toHaveLength(100)
})

test('recent uses actual session starts and falls back to title order', () => {
  const exercises = ['A', 'B', 'C'].map((title, index) => ({
    title,
    id: title,
    sets: [{ id: title, start: new Date(index + 1), planned: index === 2 }],
  }))
  expect(
    findExercises(
      [{ id: 's', exercises }],
      [{ id: 't', exercises: [{ title: 'D', id: 'd', sets: [{ id: 'x', start: new Date(99) }] }] }],
      {},
      label,
      { query: '', sort: 'recent' },
    ).map((row) => row.title),
  ).toEqual(['B', 'A', 'C', 'D'])
})

test('zero and legacy null count as configured while absent groups stay missing', () => {
  const metadata = { 'Жим DB': { tensionPercentage: 0, loadingDistribution: { Abs: 0, Pecs: null } } }
  const rows = findExercises([], templates, metadata, label, { query: 'Abs', muscle: Muscles.Abs })
  expect(rows[0]?.muscles).toEqual(expect.arrayContaining([Muscles.Abs, Muscles.Pecs]))
  expect(findExercises([], templates, metadata, label, { query: '', missing: true })).toHaveLength(99)
})
