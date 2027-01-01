import { useNavigation, usePreventRemove } from '@react-navigation/native'
import { evaluate, useForm, useStore } from '@tanstack/react-form'
import { useCallback, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { registerMovementDraft } from '@/store/movement-drafts'

export const useEditorDraft = <T>(defaultValues: T, scope?: (values: T) => string[], reserved = false) => {
  const { t } = useTranslation()
  const [initialValues, setInitialValues] = useState(() => defaultValues)
  const navigation = useNavigation()
  const [pendingExit, setPendingExit] = useState<() => void>()
  const form = useForm({ defaultValues: initialValues })
  const hasChanges = useStore(form.store, ({ values }) => !evaluate(values, initialValues))

  const [owner] = useState(() => Symbol('draft'))
  const values = useStore(form.store, (state) => state.values)

  useEffect(() => {
    if (scope && (hasChanges || reserved) && !pendingExit) return registerMovementDraft(owner, scope(values))
  }, [hasChanges, reserved, scope, owner, pendingExit, values])

  useEffect(() => {
    if (scope && !pendingExit && !hasChanges && !evaluate(initialValues, defaultValues)) {
      setInitialValues(defaultValues)
      form.reset(defaultValues)
    }
  }, [scope, pendingExit, hasChanges, initialValues, defaultValues, form])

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

  return { form, closeAfterWrite, owner, hasChanges }
}
