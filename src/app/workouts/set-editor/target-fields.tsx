import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { Choice } from '../choice'
import type { TTargetDraft } from './target-draft'

import type { TFormWithField } from '@/shared/components/forms/form-types'
import { Input } from '@/shared/components/forms/input'
import { SidesReadable, FeelsReadable } from '@/shared/constants'

interface IProps {
  form: TFormWithField
  draft: TTargetDraft
  change: <K extends keyof TTargetDraft>(key: K, value: TTargetDraft[K]) => void
  timed: boolean
  body: boolean
  unilateral: boolean
}

export const TargetFields = ({ form, draft: d, change, timed, body, unilateral }: IProps) => {
  const { t } = useTranslation()

  const label = (item: string) => t('plan.' + item)

  const metric = (key: 'load' | 'count', name: string) => {
    const current = d[key]
    const extreme = key === 'load' && d.kind === 'assisted' ? 'min' : 'max'

    return (
      <View className="gap-2">
        <Choice
          label={label(name)}
          choices={['none', 'exact', 'range', extreme] as const}
          value={current}
          text={label}
          onChange={(v) => change(key, v)}
          disabled={(v) => v === extreme && (key === 'count' ? d.load === 'max' || d.load === 'min' : d.count === 'max')}
        />
        {(current === 'exact' || current === 'range') && (
          <View className="flex-row gap-2">
            <Input className="flex-1" label={label(current === 'range' ? 'from' : name)} name={key + 'Low'} form={form} inputMode="decimal" />
            {current === 'range' && <Input className="flex-1" label={label('to')} name={key + 'High'} form={form} inputMode="decimal" />}
          </View>
        )}
      </View>
    )
  }

  return (
    <View className="gap-5 pb-5">
      {unilateral && (
        <Choice
          label={label('choose')}
          choices={['any', ...SidesReadable.keys()] as const}
          value={d.side}
          text={(v) => (v === 'any' ? label(v) : t(SidesReadable.get(v)!))}
          onChange={(v) => change('side', v)}
        />
      )}

      {body && (
        <Choice
          label={label('load')}
          choices={['any', 'only', 'weighted', 'assisted'] as const}
          value={d.kind}
          text={(v) => (v === 'any' ? label(v) : t('bodyweight.' + v))}
          onChange={(v) => {
            change('kind', v)
            if (d.load === 'max' || d.load === 'min' || v === 'only' || v === 'any') change('load', 'none')
          }}
        />
      )}

      {(!body || d.kind === 'weighted' || d.kind === 'assisted') && metric('load', body ? 'amount' : 'weight')}
      {metric('count', timed ? 'seconds' : 'reps')}
      <Choice
        label={label('effort')}
        choices={['any', ...FeelsReadable.keys()] as const}
        value={d.effort}
        text={(v) => (v === 'any' ? label(v) : t(FeelsReadable.get(v)!))}
        onChange={(v) => change('effort', v)}
      />
      <Input label={label('rest')} name="rest" form={form} inputMode="decimal" />
      <Input label={label('instruction')} name="comment" form={form} multiline />
    </View>
  )
}
