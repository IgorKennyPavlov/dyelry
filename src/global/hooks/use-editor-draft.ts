import { useNavigation, usePreventRemove } from '@react-navigation/native'
import { evaluate, useForm, useStore } from '@tanstack/react-form'
import { useCallback, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

export const useEditorDraft = <T>(defaultValues: T) => {
  const { t } = useTranslation()
  const [initialValues] = useState(() => defaultValues)
  const navigation = useNavigation()
  const [pendingExit, setPendingExit] = useState<() => void>()
  const form = useForm({ defaultValues: initialValues })
  const hasChanges = useStore(form.store, ({ values }) => !evaluate(values, initialValues))

  usePreventRemove(hasChanges && !pendingExit, ({ data }) => {
    Alert.alert(
      t('alert.discardChanges.title'),
      t('alert.discardChanges.text'),
      [
        { text: t('action.cancel'), style: 'cancel' },
        {
          text: t('action.discard'),
          style: 'destructive',
          onPress: () => navigation.dispatch(data.action),
        },
      ],
      { cancelable: true },
    )
  })

  // Wait until the saved draft no longer blocks removal before dispatching.
  const closeAfterWrite = useCallback((close: () => void) => setPendingExit(() => close), [])
  useEffect(() => {
    pendingExit?.()
  }, [pendingExit])

  return { form, closeAfterWrite }
}
