import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Text, Image, Pressable } from 'react-native'

import { InputSummary } from './input-summary'
import { Picture } from './picture'
import { exportReport, sensitive, type ISelection } from './report'

import { attemptAsync } from '@/shared/attempt'
import { ActionButton } from '@/shared/components/action-button'
import { ActionIcon } from '@/shared/components/action-icon'
import { DetailsSheet } from '@/shared/components/details-sheet'
import { shareFile } from '@/store/file-system'
import { requireOwner } from '@/store/restore'

interface IPreviewProps {
  selection: ISelection
  owner: string
  close: () => void
}

export const Preview = ({ selection, owner, close }: IPreviewProps) => {
  const { t } = useTranslation()
  const [json, setJson] = useState(false)
  const [include, setInclude] = useState(false)
  const [busy, setBusy] = useState(false)
  const [page, setPage] = useState(0)
  const [inspect, setInspect] = useState(false)
  const [png, setPng] = useState<string>()
  const report = useMemo(() => exportReport(selection, include), [selection, include])
  const content = useMemo(() => (json ? JSON.stringify(report, null, 2) : ''), [json, report])
  const pageSize = 3000
  const pages = Math.ceil(content.length / pageSize)
  const available = report.rows.length > 0
  const privacy = sensitive(selection)

  const toggle = () => {
    setInspect(false)
    setPage(0)
    setInclude(!include)
    setPng(undefined)
  }

  const share = async () => {
    if (!available || busy || (!json && !png)) return
    setBusy(true)
    const result = await attemptAsync(() =>
      shareFile(
        'DYELry-Progress.' + (json ? 'json' : 'png'),
        (file) => {
          requireOwner(owner)
          if (json) file.writeSync(content)
          else file.writeSync(png!, { encoding: 'base64' })
        },
        json ? 'json' : 'png',
      ),
    )
    setBusy(false)
    if (!result.ok) alert(t('game.failed'))
  }

  return (
    <DetailsSheet title={t('game.share')} close={close}>
      <View className="flex-row gap-2">
        <ActionButton rounded fillRow tone={json ? 'secondary' : 'primary'} icon="picture" title={t('game.picture')} onPress={() => setJson(false)} />
        <ActionButton rounded fillRow tone={json ? 'primary' : 'secondary'} icon="json" title="JSON" onPress={() => setJson(true)} />
      </View>
      <Text className="text-lg font-bold text-content-primary">
        {report.title} · {report.subtitle}
      </Text>
      {privacy && (
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: include }}
          accessibilityLabel={t('game.include')}
          onPress={toggle}
          className="min-h-[48px] flex-row items-center gap-3"
        >
          <ActionIcon name={include ? 'checked' : 'unchecked'} size={26} />
          <Text className="text-base flex-1 text-content-primary">{t('game.include')}</Text>
        </Pressable>
      )}
      {privacy && <Text className="text-content-primary">{t(include ? 'game.reveal' : 'game.hide', { count: report.omittedRows })}</Text>}
      {!available && <Text className="text-base text-content-primary">{t(privacy && !include ? 'game.hidden' : 'progress.none')}</Text>}
      {available && <InputSummary report={report} json={json} />}
      {available && !json && (
        <>
          {png === undefined && <Picture report={report} ready={setPng} />}
          {png ? (
            <Image
              accessible
              accessibilityLabel={report.title}
              source={{ uri: 'data:image/png;base64,' + png }}
              style={{ width: '100%', aspectRatio: 0.8 }}
              resizeMode="contain"
            />
          ) : (
            <Text className="text-content-primary">{t(png === '' ? 'game.failed' : 'game.render')}</Text>
          )}
        </>
      )}
      {available && json && (
        <>
          <ActionButton
            rounded
            tone="secondary"
            icon="json"
            title={t(inspect ? 'game.collapse' : 'game.inspect')}
            onPress={() => setInspect(!inspect)}
          />
          {inspect && (
            <>
              {pages > 1 && (
                <View className="flex-row gap-2 items-center">
                  <ActionButton
                    rounded
                    fillRow
                    tone="secondary"
                    disabled={!page}
                    title={t('game.previousPage')}
                    icon="previous"
                    onPress={() => setPage(page - 1)}
                  />
                  <Text className="text-content-primary">
                    {page + 1} / {pages}
                  </Text>
                  <ActionButton
                    rounded
                    fillRow
                    tone="secondary"
                    disabled={page >= pages - 1}
                    title={t('game.next')}
                    icon="next"
                    onPress={() => setPage(page + 1)}
                  />
                </View>
              )}
              <Text selectable className="font-mono text-content-primary">
                {content.slice(page * pageSize, (page + 1) * pageSize)}
              </Text>
            </>
          )}
        </>
      )}
      <ActionButton disabled={!available || busy || (!json && !png)} rounded icon="share" title={t('game.send')} onPress={share} />
    </DetailsSheet>
  )
}
