import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import styles from '../styles/components/Modal.module.css'

const CLOSE_FALLBACK_MS = 400

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  dismissible?: boolean
  children: ReactNode
}

export function Modal({ open, title, onClose, dismissible = true, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [mounted, setMounted] = useState(open)

  if (open && !mounted) setMounted(true)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) dialog.showModal()
      return
    }

    if (dialog.open) dialog.close()

    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const animationsDone = Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished))
    const timeout = new Promise((resolve) => {
      timer = setTimeout(resolve, CLOSE_FALLBACK_MS)
    })

    Promise.race([animationsDone, timeout]).then(() => {
      if (!cancelled && !dialog.open) setMounted(false)
    })
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [open])

  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (dismissible && e.target === e.currentTarget) onClose()
  }

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        if (!dismissible) e.preventDefault()
      }}
      onClick={handleBackdropClick}
    >
      {(open || mounted) && (
        <div className={styles.content}>
          <header className={styles.header}>
            <h2 id={titleId} className={styles.title}>{title}</h2>
            <button
              type="button"
              className="icon-button"
              onClick={onClose}
              disabled={!dismissible}
              aria-label="Close"
            >
              ×
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  )
}
