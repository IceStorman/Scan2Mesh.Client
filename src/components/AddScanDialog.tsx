import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { uploadScan } from '../api/scansApi'
import { formatFileSize } from '../utils/format'
import styles from '../styles/components/AddScanDialog.module.css'
import { Modal } from './Modal'

const MAX_NAME_LENGTH = 255
const ACCEPTED_EXTENSION = '.zip'

interface AddScanDialogProps {
  open: boolean
  onClose: () => void
}

function stripExtension(fileName: string) {
  const dot = fileName.lastIndexOf('.')
  return dot > 0 ? fileName.slice(0, dot) : fileName
}

function AddScanForm({ onClose, onBusyChange }: { onClose: () => void; onBusyChange: (busy: boolean) => void }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const abortRef = useRef<AbortController | null>(null)

  const [name, setName] = useState('')
  const [nameEdited, setNameEdited] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const nameInvalid = submitted && name.trim() === ''
  const fileInvalid = submitted && file === null

  const upload = useMutation({
    mutationFn: ({ name, file }: { name: string; file: File }) => {
      abortRef.current = new AbortController()
      return uploadScan(name, file, abortRef.current.signal)
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries({ queryKey: ['scans'] })
      onClose()
      navigate(`/scans/${id}`)
    },
  })

  const uploading = upload.isPending

  useEffect(() => {
    onBusyChange(uploading)
  }, [uploading, onBusyChange])

  useEffect(() => () => abortRef.current?.abort(), [])

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null
    setFile(selected)
    setValidationError(null)
    if (selected && (!nameEdited || name.trim() === '')) {
      setName(stripExtension(selected.name).slice(0, MAX_NAME_LENGTH))
      setNameEdited(false)
    }
  }

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmedName = name.trim()
    setSubmitted(true)

    if (!trimmedName) return nameRef.current?.focus()
    if (!file) return fileRef.current?.focus()
    if (!file.name.toLowerCase().endsWith(ACCEPTED_EXTENSION)) {
      return setValidationError('The scan must be a .zip archive of DICOM files.')
    }
    if (file.size === 0) return setValidationError('The selected file is empty.')

    setValidationError(null)
    upload.mutate({ name: trimmedName, file })
  }

  const handleCancel = () => {
    abortRef.current?.abort()
    onClose()
  }

  const errorMessage =
    validationError ?? (upload.error && upload.error.name !== 'AbortError' ? upload.error.message : null)

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label className={styles.field}>
        <span className={styles.label}>
          Name <span className={styles.required} aria-hidden="true">*</span>
        </span>
        <input
          ref={nameRef}
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setNameEdited(true)
          }}
          maxLength={MAX_NAME_LENGTH}
          placeholder="e.g. Knee CT, patient 12"
          disabled={uploading}
          required
          aria-invalid={nameInvalid}
          autoFocus
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>
          DICOM archive <span className={styles.required} aria-hidden="true">*</span>
        </span>
        <input
          ref={fileRef}
          type="file"
          accept={`${ACCEPTED_EXTENSION},application/zip`}
          onChange={handleFileChange}
          disabled={uploading}
          required
          aria-invalid={fileInvalid}
        />
        <span className="muted">
          {file ? `${file.name} · ${formatFileSize(file.size)}` : 'A .zip with the DICOM slices of one series.'}
        </span>
      </label>

      {errorMessage && <p className="error" role="alert">{errorMessage}</p>}

      <div className={styles.actions}>
        <button type="button" onClick={handleCancel}>
          {uploading ? 'Cancel upload' : 'Cancel'}
        </button>
        <button type="submit" className="primary" disabled={uploading}>
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
      </div>
    </form>
  )
}

export function AddScanDialog({ open, onClose }: AddScanDialogProps) {
  const [busy, setBusy] = useState(false)

  return (
    <Modal open={open} title="Add scan" onClose={onClose} dismissible={!busy}>
      <AddScanForm onClose={onClose} onBusyChange={setBusy} />
    </Modal>
  )
}
