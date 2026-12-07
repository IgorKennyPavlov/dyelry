import { evaluate, useForm, useStore } from '@tanstack/react-form'
import { usePreventRemove } from 'expo-router'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

export const useEditorDraft = <T>(defaultValues: T) => {
  const { t } = useTranslation()
  const [initialValues] = useState(() => defaultValues)
  const [isLeaving, setIsLeaving] = useState(false)
  const form = useForm({ defaultValues: initialValues })
  const hasChanges = useStore(form.store, ({ values }) => !evaluate(values, initialValues))

  const disablePrevention = usePreventRemove(hasChanges && !isLeaving, ({ repeat }) => {
    Alert.alert(
      t('alert.discardChanges.title'),
      t('alert.discardChanges.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.discard'),
          style: 'destructive',
          onPress: () => {
            setIsLeaving(true)
            repeat()
          },
        },
      ],
      { cancelable: true },
    )
  })

  const closeAfterWrite = useCallback(
    (close: () => void) => {
      setIsLeaving(true)
      disablePrevention()
      close()
    },
    [disablePrevention],
  )

  return { form, closeAfterWrite }
}
