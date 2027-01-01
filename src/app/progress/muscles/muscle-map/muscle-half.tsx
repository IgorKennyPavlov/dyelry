import { G, Path } from 'react-native-svg'

import { mirroredHalf, type TResult } from '../target-comparison'
import { figures } from './muscle-geometry'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import type { TMuscle } from '@/shared/constants'

export interface IMuscleState {
  results: Map<TMuscle, TResult>
  selection?: TMuscle
  open: (id: TMuscle) => void
}

interface IMuscleHalfProps extends IMuscleState {
  view: 'front' | 'back'
  side: 'left' | 'right'
}

export const MuscleHalf = ({ view, side, results, selection, open }: IMuscleHalfProps) => {
  const { colors } = useAppAppearance()
  const { surface, outline, content } = colors
  const { half } = figures[view]
  const mirrored = mirroredHalf(view, side)

  return (
    <G scaleX={mirrored ? -1 : 1}>
      {half
        .filter((path) => !path.line)
        .map(({ d, muscle }) => {
          if (!muscle) return <Path key={d} d={d} pointerEvents="none" />
          const result = results.get(muscle)
          const status = result?.[side === 'left' ? 0 : 1] ?? result?.[0]
          return (
            <Path
              key={d}
              d={d}
              strokeWidth={1.65}
              fill={status && status !== 'unavailable' ? colors.comparison[status] : outline.separator}
              onPress={() => open(muscle)}
            />
          )
        })}
      {half
        .filter((path) => path.line)
        .map(({ d }) => (
          <Path key={d} d={d} fill="none" strokeWidth={1.2} opacity={0.75} pointerEvents="none" />
        ))}
      {selection &&
        half
          .filter((path) => path.muscle === selection)
          .map(({ d }) => (
            <G key={`outline-${d}`} fill="none" pointerEvents="none">
              <Path d={d} stroke={content.primary} strokeWidth={5} />
              <Path d={d} stroke={surface.app} strokeWidth={2.5} />
            </G>
          ))}
    </G>
  )
}
