import { G, Path } from 'react-native-svg'

import { figures } from './muscle-geometry'
import { MuscleHalf, type IMuscleState } from './muscle-half'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'

export const Figure = ({ results, selection, open, maximum }: IMuscleState) => {
  const {
    colors: { surface, outline },
  } = useAppAppearance()
  return (
    <G>
      {(['front', 'back'] as const).map((view) => {
        const { center } = figures[view]
        return (
          <G
            key={view}
            translateX={view === 'front' ? 119 : 355}
            translateY={9}
            stroke={surface.app}
            strokeLinejoin="round"
            strokeWidth={1.4}
            fill={outline.separator}
          >
            <G pointerEvents="none" fill="none" stroke={outline.field}>
              <Path strokeWidth={0.85} opacity={0.45} strokeDasharray="3 5" d="M-99 91H99 M-99 222H99 M-99 328H99 M0 0V453 M-99 447H99" />
              <Path d="M-102 66V56H-92 M92 56H102V66 M-102 386V396H-92 M92 396H102V386" />
            </G>
            {center.map(({ d, head }) => (
              <Path key={d} d={d} fill={head ? outline.field : outline.separator} pointerEvents="none" />
            ))}
            <MuscleHalf view={view} side="left" maximum={maximum} results={results} selection={selection} open={open} />
            <MuscleHalf view={view} side="right" maximum={maximum} results={results} selection={selection} open={open} />
          </G>
        )
      })}
    </G>
  )
}
