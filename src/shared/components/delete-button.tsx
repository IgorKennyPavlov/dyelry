import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ActionButton } from './action-button'
import { DestructiveDialog } from './destructive-dialog'

interface IDeleteButtonProps {
  title: string
  message?: string
  onConfirm: () => void
  rounded?: boolean
  fillRow?: boolean
}

export const DeleteButton = ({ title, message, onConfirm, rounded, fillRow }: IDeleteButtonProps) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <ActionButton title={title} tone="danger" icon="trash-outline" rounded={rounded} fillRow={fillRow} onPress={() => setOpen(true)} />
      {open && (
        <DestructiveDialog
          icon="trash-outline"
          title={title}
          message={message ?? t('areYouSure')}
          action={title}
          onCancel={close}
          onConfirm={() => {
            close()
            onConfirm()
          }}
        />
      )}
    </>
  )
}
