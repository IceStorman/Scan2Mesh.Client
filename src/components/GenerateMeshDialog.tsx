import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { processScan } from '../api/scansApi'
import formStyles from '../styles/components/DialogForm.module.css'
import styles from '../styles/components/GenerateMeshDialog.module.css'
import { Modal } from './Modal'

const MAX_NAME_LENGTH = 255
const DEFAULT_ISO_LEVEL = 300
const DEFAULT_QUALITY_PERCENT = 100
const MIN_QUALITY_PERCENT = 1

const ISO_PRESETS = [
  { label: 'Bone', isoLevel: 300 },
  { label: 'Soft tissue', isoLevel: 40 },
  { label: 'Skin', isoLevel: -500 },
] as const

interface GenerateMeshDialogProps {
  open: boolean
  scanId: string
  onClose: () => void
}

interface GenerateMeshFormProps {
  scanId: string
  onClose: () => void
  onBusyChange: (busy: boolean) => void
}

function suggestName(isoLevel: string, qualityPercent: number) {
  return `Iso ${isoLevel.trim() || '?'}, quality ${qualityPercent}%`
}

function GenerateMeshForm({ scanId, onClose, onBusyChange }: GenerateMeshFormProps) {
  const queryClient = useQueryClient()

  const [isoLevel, setIsoLevel] = useState(String(DEFAULT_ISO_LEVEL))
  const [qualityPercent, setQualityPercent] = useState(DEFAULT_QUALITY_PERCENT)
  const [customName, setCustomName] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const isoLevelRef = useRef<HTMLInputElement>(null)

  const name = customName ?? suggestName(isoLevel, qualityPercent)
  const parsedIsoLevel = isoLevel.trim() === '' ? NaN : Number(isoLevel)

  const nameInvalid = submitted && name.trim() === ''
  const isoLevelInvalid = submitted && !Number.isFinite(parsedIsoLevel)

  const generate = useMutation({
    mutationFn: () =>
      processScan(scanId, { name: name.trim(), isoLevel: parsedIsoLevel, quality: qualityPercent / 100 }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['scan', scanId] })
      onClose()
    },
  })

  const busy = generate.isPending

  useEffect(() => {
    onBusyChange(busy)
  }, [busy, onBusyChange])

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)

    if (name.trim() === '') return nameRef.current?.focus()
    if (!Number.isFinite(parsedIsoLevel)) return isoLevelRef.current?.focus()

    generate.mutate()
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
          onChange={(e) => setCustomName(e.target.value)}
          maxLength={MAX_NAME_LENGTH}
          disabled={busy}
          required
          aria-invalid={nameInvalid}
          autoFocus
        />
      </label>

      <div className={formStyles.field}>
        <label className={formStyles.label} htmlFor="generate-mesh-iso-level">
          Iso level, HU <span className={formStyles.required} aria-hidden="true">*</span>
        </label>
        <input
          id="generate-mesh-iso-level"
          ref={isoLevelRef}
          type="number"
          step="any"
          value={isoLevel}
          onChange={(e) => setIsoLevel(e.target.value)}
          disabled={busy}
          required
          aria-invalid={isoLevelInvalid}
          aria-describedby="generate-mesh-iso-level-hint"
        />
        <div className={styles.presets} role="group" aria-label="Iso level presets">
          {ISO_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={styles.preset}
              aria-pressed={parsedIsoLevel === preset.isoLevel}
              onClick={() => setIsoLevel(String(preset.isoLevel))}
              disabled={busy}
            >
              {preset.label} · {preset.isoLevel}
            </button>
          ))}
        </div>
        <span id="generate-mesh-iso-level-hint" className="muted">
          The surface is built where the scan density crosses this value.
        </span>
      </div>

      <div className={formStyles.field}>
        <label className={formStyles.label} htmlFor="generate-mesh-quality">
          Quality
        </label>
        <div className={styles.qualityRow}>
          <input
            id="generate-mesh-quality"
            type="range"
            min={MIN_QUALITY_PERCENT}
            max={100}
            step={1}
            value={qualityPercent}
            onChange={(e) => setQualityPercent(Number(e.target.value))}
            disabled={busy}
            aria-describedby="generate-mesh-quality-hint"
          />
          <output htmlFor="generate-mesh-quality" className={styles.qualityValue}>
            {qualityPercent}%
          </output>
        </div>
        <span id="generate-mesh-quality-hint" className="muted">
          Share of triangles kept after simplification. Lower is smaller and faster to load.
        </span>
      </div>

      {generate.error && <p className="error" role="alert">{generate.error.message}</p>}

      <div className={formStyles.actions}>
        <button type="button" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Starting…' : 'Generate'}
        </button>
      </div>
    </form>
  )
}

export function GenerateMeshDialog({ open, scanId, onClose }: GenerateMeshDialogProps) {
  const [busy, setBusy] = useState(false)

  return (
    <Modal open={open} title="Generate mesh" onClose={onClose} dismissible={!busy}>
      <GenerateMeshForm scanId={scanId} onClose={onClose} onBusyChange={setBusy} />
    </Modal>
  )
}
