import type { ReactNode } from 'react'
import styles from '../styles/components/ConfirmDialog.module.css'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  busyLabel?: string
  dismissLabel?: string
  onConfirm: () => void
  onClose: () => void
  busy?: boolean
  error?: string | null
}

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  busyLabel = confirmLabel,
  dismissLabel = 'Cancel',
  onConfirm,
  onClose,
  busy = false,
  error = null,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onClose} dismissible={!busy}>
      <div className={styles.body}>{children}</div>

      {error && <p className="error" role="alert">{error}</p>}

      <div className={styles.actions}>
        <button type="button" onClick={onClose} disabled={busy}>
          {dismissLabel}
        </button>
        <button type="button" className="danger" onClick={onConfirm} disabled={busy}>
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
