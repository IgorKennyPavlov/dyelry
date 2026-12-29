import type { TWorkoutMutationOutcome } from '@/store/persistent-store/create-workout-store'

interface ICopyJump {
  name: 'Sessions' | 'Library' | 'Templates'
  target?: string
}

// Jump between existing tabs so the editor draft and both nested stacks survive.
export const copyNavigation = (result: TWorkoutMutationOutcome, destination: 'session' | 'template', libraryKey?: string): ICopyJump[] => {
  if (result !== 'success') return []
  if (destination === 'session') return [{ name: 'Sessions' }]
  // First entry already defaults to Templates. A mounted Library can be on Exercises.
  return libraryKey ? [{ name: 'Library' }, { name: 'Templates', target: libraryKey }] : [{ name: 'Library' }]
}
