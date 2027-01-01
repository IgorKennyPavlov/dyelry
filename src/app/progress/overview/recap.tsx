import { useAudioPlayer } from 'expo-audio'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, Animated, Text, View } from 'react-native'

import { identity, type medalChanges } from './medals'

import { ActionIcon } from '@/shared/components/action-icon'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { useAppSettings } from '@/store/app-settings'

interface IRecapProps {
  changes: ReturnType<typeof medalChanges>
  close: () => void
}

export const Recap = ({ changes, close }: IRecapProps) => {
  const { t } = useTranslation()
  const cue = useAudioPlayer(require('./victory.m4a'))
  const fall = useRef(new Animated.Value(0)).current
  const win = changes.gained.length > 0
  const sounds = useAppSettings((s) => s.settings.audibleCues)

  useEffect(() => {
    if (win && sounds) cue.play()
  }, [win, cue, sounds])

  useEffect(() => {
    if (!win) return
    let visible = true
    const rain = Animated.timing(fall, { toValue: 1, duration: 1600, useNativeDriver: true })
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (visible && !reduce) rain.start()
    })
    return () => {
      visible = false
      rain.stop()
    }
  }, [fall, win])

  return (
    <DetailsSheet title={t(win ? 'game.congrats' : 'game.medals')} close={close}>
      {win && (
        <View className="h-14 overflow-hidden items-center justify-center" pointerEvents="none">
          <ActionIcon name="medal" size={44} />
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
                  { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [-10 - ((i * 23) % 100), 74 + (i % 15)] }) },
                  { rotate: fall.interpolate({ inputRange: [0, 1], outputRange: [i * 7 + 'deg', i * 17 + 300 + 'deg'] }) },
                ],
              }}
            />
          ))}
        </View>
      )}
      {(['gained', 'lost'] as const).map(
        (kind) =>
          changes[kind].length > 0 && (
            <View key={kind} className="gap-2">
              <Text className="text-lg font-semibold text-content-primary">
                {t('game.' + kind)} · {changes[kind].length}
              </Text>
              {changes[kind].map((m) => (
                <Text key={identity(m)} className="text-base text-content-primary">
                  {m.after[0].movement} · {t('game.' + m.kind)}
                </Text>
              ))}
            </View>
          ),
      )}
    </DetailsSheet>
  )
}
