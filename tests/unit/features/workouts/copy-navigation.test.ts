import { expect, test } from 'bun:test'
import { TabActions, TabRouter } from 'expo-router/build/react-navigation/routers/TabRouter'

import { copyNavigation } from '@/features/workouts/copy-navigation'

test('a successful copy selects Templates in a mounted Library and preserves its stack', () => {
  const names = ['template', 'exercise-data']
  const routes = names.map((name) => ({ name, key: name + '-key', state: { key: name + '-stack', routes: [{ name: 'index' }] } }))
  const library = { key: 'library-key', routeKeySeq: 2, stale: false as const, index: 1, routeNames: names, routes }
  const [outer, nested] = copyNavigation('success', 'template', library.key)
  expect(outer).toEqual({ name: '(library)' })
  expect(nested?.target).toBe(library.key)
  const result = TabRouter({ backBehavior: 'none' }).getStateForAction(
    library,
    { ...TabActions.jumpTo(nested.name), target: nested.target },
    { routeNames: names, routeGetIdList: {} },
  )
  if (!result || typeof result !== 'object') throw Error('Library did not handle the jump')
  expect(result.state.index).toBe(0)
  expect(result.state.routes).toEqual(routes)
})
test('first entry uses the default Templates tab', () => expect(copyNavigation('success', 'template')).toEqual([{ name: '(library)' }]))
test('creating a Session switches to the existing Session stack without replacing the draft', () =>
  expect(copyNavigation('success', 'session')).toEqual([{ name: 'session' }]))
test('failed writes leave both stacks in place', () => {
  expect(copyNavigation('failure', 'session')).toEqual([])
  expect(copyNavigation('failure', 'template', 'mounted')).toEqual([])
})
