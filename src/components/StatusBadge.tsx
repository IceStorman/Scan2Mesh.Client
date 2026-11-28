import { MeshStatus } from '../api/types'
import styles from '../styles/components/StatusBadge.module.css'

const labels: Record<MeshStatus, string> = {
  [MeshStatus.Pending]: 'Pending',
  [MeshStatus.Processing]: 'Processing',
  [MeshStatus.Completed]: 'Completed',
  [MeshStatus.Failed]: 'Failed',
}

const variants: Record<MeshStatus, string> = {
  [MeshStatus.Pending]: styles.pending,
  [MeshStatus.Processing]: styles.processing,
  [MeshStatus.Completed]: styles.completed,
  [MeshStatus.Failed]: styles.failed,
}

export function StatusBadge({ status }: { status: MeshStatus }) {
  const className = [styles.badge, variants[status]].filter(Boolean).join(' ')
  return <span className={className}>{labels[status] ?? `Unknown (${status})`}</span>
}
