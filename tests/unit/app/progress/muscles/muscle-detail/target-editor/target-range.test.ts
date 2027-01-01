import { expect, test } from 'bun:test'

import { parseTarget } from '@/app/progress/muscles/muscle-detail/target-editor/target-range'
import { editTarget } from '@/store/weekly-targets'

test('edits and removes only the selected muscle and measure', () => {
  const initial = editTarget({}, 'Pecs', 'sets', [1, 2])
  const other = editTarget(initial, 'Bis', 'volume', [2, 4])
  const added = editTarget(other, 'Pecs', 'tension', [15, 60])
  const changed = editTarget(added, 'Pecs', 'sets', [3, 3])
  expect(changed.Bis).toBe(other.Bis)
  expect(changed.Pecs?.tension).toBe(added.Pecs?.tension)
  expect(editTarget(changed, 'Pecs', 'volume')).toBe(changed)
  expect(added.Pecs?.sets).toEqual([1, 2])
  expect(changed.Pecs).toEqual({ sets: [3, 3], tension: [15, 60] })
  expect(editTarget(changed, 'Pecs', 'tension')).toEqual({ Pecs: { sets: [3, 3] }, Bis: { volume: [2, 4] } })
  expect(editTarget(initial, 'Pecs', 'sets')).toEqual({})
})

test('accepts zero, exact ranges and minute rollover', () => {
  expect(parseTarget('sets', '0', '1').data).toEqual([0, 1])
  expect(parseTarget('volume', '52', '52').data).toEqual([52, 52])
  expect(parseTarget('tension', '', '1', '59', '00').data).toEqual([59, 60])
})
test('rejects empty, unsafe, fractional, negative and reversed ranges', () => {
  for (const input of ['', ' ', '-1', '2.5', 'Infinity', '1e3', '9'.repeat(400)]) expect(parseTarget('sets', input, '4').success).toBe(false)
  expect(parseTarget('volume', '0', '0').success).toBe(false)
  expect(parseTarget('sets', '4', '3').success).toBe(false)
  expect(parseTarget('tension', '1', '2', '60').success).toBe(false)
  expect(parseTarget('tension', '', '2').success).toBe(false)
})
