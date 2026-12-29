import { StackRouter, CommonActions } from '@react-navigation/routers'
import { test, expect } from 'bun:test'

import { setHistoryRoutes } from '@/features/workouts/set-history-routes'

const target = { sessionID: 'a/b', exerciseID: 'c', setID: 'x' }
const router = StackRouter({})
const config = { routeNames: ['SessionsHome', 'Workout', 'Exercise', 'EditSet'], routeParamList: {}, routeGetIdList: {} }

test('opening a flagged set from the list creates the exact exercise and workout for Back', () => {
  const start = router.getInitialState(config)
  const routes = setHistoryRoutes(start.routes, target)
  const open = router.getRehydratedState({ index: routes.length - 1, routes: [...routes] }, config)
  const back = router.getStateForAction(open, CommonActions.goBack(), config)
  expect(back?.routes.at(-1)).toMatchObject({ name: 'Exercise', params: { sessionID: 'a/b', exerciseID: 'c' } })
  expect(back?.routes[1]).toMatchObject({ name: 'Workout', params: { sessionID: 'a/b' } })
  expect(back?.routes[0].key).toBe(start.routes[0].key)
})

test('reuse only matching parents, including IDs that contain slashes', () => {
  const first = { name: 'SessionsHome', key: 'home' }
  const workout = { name: 'Workout', key: 'workout', params: { sessionID: 'a/b' } }
  const exercise = { name: 'Exercise', key: 'exercise', params: { sessionID: 'a/b', exerciseID: 'c' } }
  const entries = [first, workout, exercise]
  const same = setHistoryRoutes(entries, target)
  expect(same[1].key).toBe('workout')
  expect(same[2].key).toBe('exercise')
  const other = setHistoryRoutes(entries, { ...target, exerciseID: 'd' })
  expect(other[1].key).toBe('workout')
  expect(other[2].key).toBeUndefined()
  const different = setHistoryRoutes(entries, { ...target, sessionID: 'a', exerciseID: 'b/c' })
  expect(different[1].key).toBeUndefined()
  expect(different[2].key).toBeUndefined()
})
