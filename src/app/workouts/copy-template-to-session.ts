import { duplicateWorkout } from './copy-to-template'

import type { ISessionProps } from '@/shared/types'
export const copyTemplateToSession = (template: ISessionProps, createID: () => string) =>
  duplicateWorkout(template, createID, { planned: true, mode: 'original', template: true })
