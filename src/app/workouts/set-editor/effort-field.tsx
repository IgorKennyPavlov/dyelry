import Ionicons from '@expo/vector-icons/Ionicons'
import { type ComponentRef, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, Keyboard, Pressable, Text, View } from 'react-native'

import { EffortGuide } from './effort-guide'
import { effortTextClasses } from '../effort-styles'

import type { TFormWithField } from '@/shared/components/forms/form-types'
import { FeelsReadable, FeelColorRoles } from '@/shared/constants'

interface IEffortFieldProps {
  form: TFormWithField
  checkWidth: number
}
const effortBorderClasses = {
  nothing: 'border-effort-nothing',
  easy: 'border-effort-easy',
  ok: 'border-effort-ok',
  hard: 'border-effort-hard',
  failed: 'border-effort-failed',
}

export const EffortField = ({ form, checkWidth }: IEffortFieldProps) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const trigger = useRef<ComponentRef<typeof View>>(null)
  const close = () => {
    setOpen(false)
    setTimeout(() => {
      if (trigger.current) AccessibilityInfo.sendAccessibilityEvent(trigger.current, 'focus')
    }, 300)
  }
  const feelingOptions = useMemo(
    () =>
      Array.from(FeelsReadable.entries()).map(([value, translationKey]) => {
        return {
          label: t(translationKey),
          value,
          role: FeelColorRoles[value],
        }
      }),
    [t],
  )

  return (
    <form.Field name="feels">
      {(field) => (
        <View className="mt-2">
          <View className="flex-row items-center">
            <Text className="text-base font-semibold text-content-primary">{t('label.feels')}</Text>
            <Pressable
              ref={trigger}
              className="w-12 h-12 justify-center items-center"
              accessibilityRole="button"
              accessibilityLabel={t('effort.title')}
              onPress={() => {
                Keyboard.dismiss()
                setOpen(true)
              }}
            >
              <Ionicons name="information-circle-outline" size={23} className="!text-icon-indicator" accessible={false} />
            </Pressable>
          </View>
          {open && <EffortGuide close={close} />}
          <View className="flex-row flex-wrap gap-2">
            {feelingOptions.map(({ value, label, role }) => {
              const selected = field.state.value === value
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked: selected }}
                  onPress={() => field.handleChange(value)}
                  className={`min-h-[48px] grow flex-row items-center justify-center rounded-xl bg-surface-autocomplete px-3 py-2 border ${selected ? effortBorderClasses[role] : 'border-transparent'}`}
                >
                  <View style={{ width: checkWidth }}>{selected && <Text className={`text-base font-bold ${effortTextClasses[role]}`}>✓</Text>}</View>
                  <Text className={`shrink text-center text-base font-bold ${effortTextClasses[role]}`}>{label}</Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      )}
    </form.Field>
  )
}
