import { MeshStatus } from '../api/types'

const labels: Record<MeshStatus, string> = {
  [MeshStatus.Pending]: 'Pending',
  [MeshStatus.Processing]: 'Processing',
  [MeshStatus.Completed]: 'Completed',
  [MeshStatus.Failed]: 'Failed',
}

const classes: Record<MeshStatus, string> = {
  [MeshStatus.Pending]: 'badge badge-pending',
  [MeshStatus.Processing]: 'badge badge-processing',
  [MeshStatus.Completed]: 'badge badge-completed',
  [MeshStatus.Failed]: 'badge badge-failed',
}

export function StatusBadge({ status }: { status: MeshStatus }) {
  return <span className={classes[status] ?? 'badge'}>{labels[status] ?? `Unknown (${status})`}</span>
}
