import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import Svg, { G, Text, Rect, Line } from 'react-native-svg'

import { amountText, type TDocument } from './report'
import { Figure } from '../muscle-map/figure'
import { scaleMaximum } from '../muscle-map/muscle-map'

import { useAppAppearance } from '@/shared/appearance/appearance-provider'

interface IPictureProps {
  report: TDocument
  ready: (png: string) => void
}

const short = (text: string, limit = 28) =>
  Array.from(text).length <= limit
    ? text
    : Array.from(text)
        .slice(0, limit - 1)
        .join('') + '…'

export const Picture = ({ report, ready }: IPictureProps) => {
  const svg = useRef<Svg>(null)
  const {
    colors: { content, surface, outline },
  } = useAppAppearance()
  const { t, i18n } = useTranslation()

  useEffect(() => {
    let active = true
    const frame = requestAnimationFrame(() =>
      svg.current?.toDataURL(
        (png) => {
          if (active) ready(png)
        },
        { width: 1080, height: 1350 },
      ),
    )
    const timer = setTimeout(() => {
      if (active) ready('')
    }, 7000)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [ready])

  const { rows, visual } = report
  const map = new Map(rows.flatMap((r) => (r.muscle && r.value !== null ? [[r.muscle, r.value] as const] : [])))
  const points = rows.map((r) => (Array.isArray(r.value) ? r.value : [r.value]))
  const maximum = visual === 'map' ? scaleMaximum(map) : points.flat().reduce<number>((peak, v) => Math.max(peak, v ?? 0), 0)
  const focus = rows.find((r) => r.selected) ?? rows[0]
  const value =
    report.xp !== undefined
      ? (report.level ? t('game.level') + ' ' + report.level + '   /   ' : '') + Math.round(report.xp).toLocaleString(i18n.language) + ' XP'
      : amountText(focus, t, i18n.language)
  const caption = Array.isArray(report.period) ? report.period.join(' - ') : report.metric === 'medals' ? t('game.medals') : t('game.all')
  const shown = rows.slice(0, visual ? 3 : 6)
  const ink = content.primary
  const accent = '#fb742d'

  return (
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" className="absolute" style={{ left: -1500 }}>
      <Svg ref={svg} width={324} height={405} viewBox="0 0 1080 1350">
        <Rect width="1080" height="1350" fill={surface.app} />
        <Rect x={56} y={55} width={14} height={46} fill={accent} />
        <Text x={90} y={96} fill={accent} fontWeight="bold" fontSize={48}>
          DYELry
        </Text>
        <Text x={1020} y={92} textAnchor="end" fontSize={32} fill={ink}>
          {caption}
        </Text>
        <Text x={56} y={185} fill={ink} fontWeight="bold" fontSize={58}>
          {short(report.title, 23)}
        </Text>
        <Text x={56} y={248} fill={ink} fontSize={38}>
          {short(report.subtitle, 36)}
        </Text>
        <Text x={56} y={338} fill={ink} fontWeight="bold" fontSize={value.length > 23 ? 42 : 62}>
          {short(value, 37)}
        </Text>
        <Text x={56} y={398} fill={ink} fontSize={34}>
          {short(report.summary ?? (report.xp === undefined ? focus.label : t('game.period')), 43)}
        </Text>

        {visual === 'map' && (
          <G translateX={310} translateY={420} scale={0.95}>
            <Figure results={map} maximum={maximum} />
          </G>
        )}
        {visual === 'chart' && (
          <G translateX={60} translateY={470}>
            <Line x1="0" x2="960" y1="310" y2="310" stroke={outline.field} strokeWidth="3" />
            {points.map((pair, i) => {
              const width = 960 / points.length
              return (
                <G key={i} translateX={width * i}>
                  {rows[i].selected && <Rect width={width} height={338} rx={9} fill={accent} opacity={0.13} />}
                  {pair.map((point, j) => {
                    const height = maximum && point ? (point / maximum) * 295 : 3
                    return point === null ? null : (
                      <Rect
                        key={j}
                        x={width * (0.1 + (0.82 * j) / pair.length)}
                        width={(width * 0.72) / pair.length}
                        height={height}
                        y={310 - height}
                        fill={accent}
                        opacity={j ? 0.55 : 1}
                      />
                    )
                  })}
                </G>
              )
            })}
            <Text x={0} y={385} fill={ink} fontSize={30}>
              {rows[0].label}
            </Text>
            <Text x={960} textAnchor="end" y={385} fill={ink} fontSize={30}>
              {rows.at(-1)!.label}
            </Text>
          </G>
        )}
        {visual && (
          <Text x={1020} y={900} textAnchor="end" fill={ink} fontSize={30}>
            {'0 - ' + maximum.toLocaleString(i18n.language, { maximumFractionDigits: 2 }) + ' ' + focus.unit}
          </Text>
        )}
        {shown.map((row, i) => (
          <G key={i} translateY={(visual ? 930 : 465) + i * (visual ? 99 : 128)}>
            <Line x1={56} x2={1024} y1={0} y2={0} stroke={outline.field} strokeWidth={2} />
            <Text x={56} y={50} fill={ink} fontSize={37} fontWeight="bold">
              {short(row.label, 19)}
            </Text>
            <Text x={1020} y={50} textAnchor="end" fontSize={30} fill={ink}>
              {short(amountText(row, t, i18n.language), 24)}
            </Text>
            {row.detail && (
              <Text x={56} y={97} fill={ink} fontSize={30}>
                {short(row.detail, 47)}
              </Text>
            )}
          </G>
        ))}
        <Text x={56} y={1300} fill={ink} fontSize={34}>
          {t('game.shown', { count: rows.length, shown: shown.length })}
        </Text>
        {report.bodyweightOmitted && (
          <Text x={1020} y={1300} textAnchor="end" fill={ink} fontSize={30}>
            {t('game.omitted')}
          </Text>
        )}
      </Svg>
    </View>
  )
}
