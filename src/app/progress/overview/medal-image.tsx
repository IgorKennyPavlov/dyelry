import { Image, type ImageSourcePropType } from 'react-native'

import type { TMedal } from './medals'

interface IMedalImageProps {
  kind: TMedal['kind']
  size: number
}

const artwork: Record<TMedal['kind'], ImageSourcePropType> = {
  strength: require('./medals/strength.png'),
  repetitions: require('./medals/repetitions.png'),
  endurance: require('./medals/endurance.png'),
  density: require('./medals/density.png'),
  persistence: require('./medals/persistence.png'),
  consistency: require('./medals/consistency.png'),
}

export const MedalImage = ({ kind, size }: IMedalImageProps) => (
  <Image
    accessible={false}
    source={artwork[kind]}
    resizeMode="contain"
    fadeDuration={0}
    style={{ width: size, height: size, maxWidth: '100%', alignSelf: 'center' }}
  />
)
