import { TabActions, TabRouter } from '@react-navigation/routers'
import { expect, test } from 'bun:test'

import { copyNavigation } from '@/features/workouts/copy-navigation'

test('a successful copy selects Templates in a mounted Library and preserves its stack', () => {
  const names = ['Templates', 'Exercises']
  const routes = names.map((name) => ({ name, key: name + '-key', state: { key: name + '-stack', routes: [{ name: 'index' }] } }))
  const router = TabRouter({ backBehavior: 'none' })
  const config = { routeNames: names, routeParamList: {}, routeGetIdList: {} }
  const library = { ...router.getInitialState(config), index: 1, routes }
  const [outer, nested] = copyNavigation('success', 'template', library.key)
  expect(outer).toEqual({ name: 'Library' })
  expect(nested?.target).toBe(library.key)
  const result = router.getStateForAction(library, { ...TabActions.jumpTo(nested.name), target: nested.target }, config)
  if (!result || typeof result !== 'object') throw Error('Library did not handle the jump')
  expect(result.index).toBe(0)
  expect(result.routes).toEqual(routes)
})
test('first entry uses the default Templates tab', () => expect(copyNavigation('success', 'template')).toEqual([{ name: 'Library' }]))
test('creating a Session switches to the existing Session stack without replacing the draft', () =>
  expect(copyNavigation('success', 'session')).toEqual([{ name: 'Sessions' }]))
test('failed writes leave both stacks in place', () => {
  expect(copyNavigation('failure', 'session')).toEqual([])
  expect(copyNavigation('failure', 'template', 'mounted')).toEqual([])
})
