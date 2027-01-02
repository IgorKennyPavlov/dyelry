import { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, View } from 'react-native'

export const Confetti = () => {
  const fall = useRef(new Animated.Value(0)).current

  useEffect(() => {
    let visible = true
    const rain = Animated.timing(fall, { toValue: 1, duration: 1600, useNativeDriver: true })

    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (visible && !reduce) rain.start()
    })

    return () => {
      visible = false
      rain.stop()
    }
  }, [fall])

  return (
    <View className="absolute top-0 w-full h-64 overflow-hidden" pointerEvents="none">
      {Array.from({ length: 42 }, (_, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: (((i * 37) % 99) + '%') as `${number}%`,
            width: 5,
            height: 12,
            backgroundColor: ['#ff7535', '#e9be46', '#4fd598'][i % 3],
            transform: [
              { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [-20 - ((i * 23) % 100), 270 + (i % 65)] }) },
              { rotate: fall.interpolate({ inputRange: [0, 1], outputRange: [i * 7 + 'deg', i * 17 + 300 + 'deg'] }) },
            ],
          }}
        />
      ))}
    </View>
  )
}
