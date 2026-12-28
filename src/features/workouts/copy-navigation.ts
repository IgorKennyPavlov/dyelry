import type { TWorkoutMutationOutcome } from '@/store/persistent-store/create-workout-store'

interface ICopyJump {
  name: 'session' | '(library)' | 'template'
  target?: string
}

// Jump between existing tabs so the editor draft and both nested stacks survive.
export const copyNavigation = (result: TWorkoutMutationOutcome, destination: 'session' | 'template', libraryKey?: string): ICopyJump[] => {
  if (result !== 'success') return []
  if (destination === 'session') return [{ name: 'session' }]
  // First entry already defaults to Templates. A mounted Library can be on Exercises.
  return libraryKey ? [{ name: '(library)' }, { name: 'template', target: libraryKey }] : [{ name: '(library)' }]
}
