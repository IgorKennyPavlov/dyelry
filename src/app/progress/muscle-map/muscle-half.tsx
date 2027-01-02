import { G, Path } from 'react-native-svg'

import { figures } from './muscle-geometry'
import type { TSideTotals } from '../report/workload'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'
import type { TMuscle } from '@/shared/constants'

export interface IMuscleState {
  results: Map<TMuscle, number | TSideTotals>
  maximum: number
  selection?: TMuscle
  open?: (id: TMuscle) => void
}

interface IMuscleHalfProps extends IMuscleState {
  view: 'front' | 'back'
  side: 'left' | 'right'
}

export const MuscleHalf = ({ view, side, maximum, results, selection, open }: IMuscleHalfProps) => {
  const { colors } = useAppAppearance()
  const { surface, outline, content } = colors
  const { half } = figures[view]
  const mirrored = view === 'front' ? side === 'right' : side === 'left'

  return (
    <G scaleX={mirrored ? -1 : 1}>
      {half
        .filter((path) => !path.line)
        .map(({ d, muscle }) => {
          if (!muscle) return <Path key={d} d={d} pointerEvents="none" />
          const result = results.get(muscle)
          const amount = typeof result === 'number' ? result : result?.[side === 'left' ? 0 : 1]
          return (
            <Path
              key={d}
              d={d}
              strokeWidth={1.65}
              fill={amount === null || amount === undefined ? outline.field : amount === 0 ? outline.separator : '#f67433'}
              fillOpacity={amount ? 0.2 + (0.8 * amount) / maximum : 1}
              strokeDasharray={amount === null || amount === undefined ? '3 3' : undefined}
              onPress={() => open?.(muscle)}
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
