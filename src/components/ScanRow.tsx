import { Link } from 'react-router'
import type { ScanSummary } from '../api/types'
import { formatDate } from '../utils/format'
import styles from '../styles/components/ScanRow.module.css'

export function ScanRow({ scan }: { scan: ScanSummary }) {
  const meshLabel = scan.meshCount === 1 ? '1 mesh' : `${scan.meshCount} meshes`

  return (
    <li>
      <Link to={`/scans/${scan.id}`} className={styles.row}>
        <span className={styles.main}>
          <span className={styles.name}>{scan.name}</span>
          <span className="muted">
            {meshLabel} · Uploaded {formatDate(scan.createdAt)}
          </span>
        </span>
        <span className={styles.chevron} aria-hidden="true">›</span>
      </Link>
    </li>
  )
}
