import { expect, test } from 'bun:test'

import { figures } from '@/features/stats/muscle-geometry'
import { Muscles } from '@/global/constants'

test('front and back together cover every muscle and retain shared IDs', () => {
  const regions = Object.values(figures).map(({ half }) => half.flatMap(({ muscle }) => (muscle ? [muscle] : [])))
  expect(new Set(regions.flat())).toEqual(new Set(Object.values(Muscles)))
  expect(regions[0]?.filter((id) => regions[1]?.includes(id))).toContain(Muscles.Lats)
})
