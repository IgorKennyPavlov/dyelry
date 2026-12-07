import { expect, test } from 'bun:test'

import { formatProfileName } from '@/features/profiles/profile-name'

test.each([
  ['q', 'Q'],
  ['training', 'TR'],
  ['Ada   Lovelace Byron', 'AL'],
  ['  анна\t  белова  ', 'АБ'],
  ['e\u0301lodie Martin', 'E\u0301M'],
  ['👩‍🔬z', '👩‍🔬Z'],
])('derives initials from %s', (username, initials) => {
  expect(formatProfileName(username).initials).toBe(initials)
})

test.each(['x', 'abcdefghijklmno', 'abcdefghijklm👩‍🔬e\u0301'])('keeps a username within 15 graphemes: %s', (username) => {
  expect(formatProfileName(username).label).toBe(username)
})

test.each(['o', 'e\u0301', '👩‍🔬'])('keeps the fourteenth grapheme intact: %s', (character) => {
  expect(formatProfileName(`abcdefghijklm${character}xyz`).label).toBe(`abcdefghijklm${character}…`)
})
