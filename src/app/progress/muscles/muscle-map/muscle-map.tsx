import { View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'

import { figures } from './muscle-geometry'
import { MuscleHalf, type IMuscleState } from './muscle-half'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'

export const MuscleMap = ({ results, selection, open }: IMuscleState) => {
  const { colors } = useAppAppearance()
  const { surface, outline } = colors
  return (
    <View
      className="self-center w-full max-w-[356px]"
      style={{ aspectRatio: 474 / 475 }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height="100%" viewBox="0 0 474 475">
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
              <MuscleHalf view={view} side="left" results={results} selection={selection} open={open} />
              <MuscleHalf view={view} side="right" results={results} selection={selection} open={open} />
            </G>
          )
        })}
      </Svg>
    </View>
  )
}
