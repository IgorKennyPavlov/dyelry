import { useAudioPlayer } from 'expo-audio'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { Confetti } from './confetti'
import { MedalCard } from './medal-card'
import { identity, type medalChanges } from './medals'

import { DetailsSheet } from '@/shared/components/details-sheet'
import { useAppSettings } from '@/store/app-settings'

interface IRecapProps {
  changes: ReturnType<typeof medalChanges>
  close: () => void
}

export const Recap = ({ changes, close }: IRecapProps) => {
  const { t } = useTranslation()
  const cue = useAudioPlayer(require('./victory.m4a'))
  const win = changes.gained.length > 0
  const sounds = useAppSettings((s) => s.settings.audibleCues)

  useEffect(() => {
    if (win && sounds) cue.play()
  }, [win, cue, sounds])

  return (
    <DetailsSheet title={t(win ? 'game.congrats' : 'game.medals')} close={close}>
      {(['gained', 'lost'] as const).map(
        (kind) =>
          changes[kind].length > 0 && (
            <View key={kind} className="gap-2">
              <Text className="text-lg font-semibold text-content-primary">
                {t('game.' + kind)} · {changes[kind].length}
              </Text>
              <View className="flex-row flex-wrap justify-between gap-y-3">
                {changes[kind].map((medal) => (
                  <MedalCard key={identity(medal)} medal={medal} />
                ))}
              </View>
            </View>
          ),
      )}
      {win && <Confetti />}
    </DetailsSheet>
  )
}
