import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { updateScan } from '../api/scansApi'
import type { ScanSummary } from '../api/types'
import formStyles from '../styles/components/DialogForm.module.css'
import { Modal } from './Modal'

const MAX_NAME_LENGTH = 255

interface EditScanDialogProps {
  open: boolean
  scan: ScanSummary
  onClose: () => void
}

interface EditScanFormProps {
  scan: ScanSummary
  onClose: () => void
  onBusyChange: (busy: boolean) => void
}

function EditScanForm({ scan, onClose, onBusyChange }: EditScanFormProps) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(scan.name)
  const [submitted, setSubmitted] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)

  const nameInvalid = submitted && name.trim() === ''

  const save = useMutation({
    mutationFn: (newName: string) => updateScan(scan.id, newName),
    onSuccess: async (updatedScan) => {
      queryClient.setQueryData(['scan', scan.id], updatedScan)
      await queryClient.invalidateQueries({ queryKey: ['scans'] })
      onClose()
    },
  })

  const busy = save.isPending

  useEffect(() => {
    onBusyChange(busy)
  }, [busy, onBusyChange])

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)

    const trimmedName = name.trim()
    if (trimmedName === '') return nameRef.current?.focus()
    if (trimmedName === scan.name) return onClose()

    save.mutate(trimmedName)
  }

  return (
    <form className={formStyles.form} onSubmit={handleSubmit} noValidate>
      <label className={formStyles.field}>
        <span className={formStyles.label}>
          Name <span className={formStyles.required} aria-hidden="true">*</span>
        </span>
        <input
          ref={nameRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={MAX_NAME_LENGTH}
          disabled={busy}
          required
          aria-invalid={nameInvalid}
          autoFocus
        />
      </label>

      {save.error && <p className="error" role="alert">{save.error.message}</p>}

      <div className={formStyles.actions}>
        <button type="button" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  )
}

export function EditScanDialog({ open, scan, onClose }: EditScanDialogProps) {
  const [busy, setBusy] = useState(false)

  return (
    <Modal open={open} title="Edit scan" onClose={onClose} dismissible={!busy}>
      <EditScanForm scan={scan} onClose={onClose} onBusyChange={setBusy} />
    </Modal>
  )
}
