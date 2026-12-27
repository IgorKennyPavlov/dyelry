import { View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'

import { mirroredHalf, type TResult } from './comparison'
import { figures } from './muscle-geometry'

import { useAppAppearance } from '@/global/appearance/appearance-provider'
import type { TMuscle } from '@/global/constants'

interface IMapProps {
  results: Map<TMuscle, TResult>
  selection?: TMuscle
  open?: (id: TMuscle) => void
}

export const MuscleMap = ({ results, selection, open }: IMapProps) => {
  const { colors } = useAppAppearance()
  const { surface, outline, content } = colors
  return (
    <View
      className={`self-center ${open ? 'w-full max-w-[356px]' : 'w-[148px] h-[148px]'}`}
      style={open ? { aspectRatio: 474 / 475 } : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height="100%" viewBox="0 0 474 475" pointerEvents={open ? 'auto' : 'none'}>
        {(['front', 'back'] as const).map((view) => {
          const { center, half } = figures[view]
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
              {(['left', 'right'] as const).map((side) => {
                const mirrored = mirroredHalf(view, side)
                return (
                  <G key={side} scaleX={mirrored ? -1 : 1}>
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
                            onPress={open ? () => open(muscle) : undefined}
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
              })}
            </G>
          )
        })}
      </Svg>
    </View>
  )
}
