import type { TSetParams } from '@/features/workouts/sets/set-params'

interface IHistoryRoute {
  name: string
  key: string
  params?: object
}

// A warning can jump directly from the list to a set. Reuse only matching
// parent routes so header Back and Android Back follow the same records.
export const setHistoryRoutes = (current: readonly IHistoryRoute[], params: TSetParams) => {
  const { sessionID, exerciseID } = params
  const existing = (index: number, name: string, ids: Record<string, string>) => {
    const route = current[index]
    return route?.name === name && Object.entries(ids).every(([id, value]) => route.params && Reflect.get(route.params, id) === value)
      ? route.key
      : undefined
  }
  return [
    { name: 'SessionsHome', key: existing(0, 'SessionsHome', {}) },
    { name: 'Workout', key: existing(1, 'Workout', { sessionID }), params: { sessionID } },
    { name: 'Exercise', key: existing(2, 'Exercise', { sessionID, exerciseID }), params: { sessionID, exerciseID } },
    { name: 'EditSet', params },
  ] as const
}
