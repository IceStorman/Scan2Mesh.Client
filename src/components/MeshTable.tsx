import { meshFileUrl } from '../api/scansApi'
import { MeshStatus, type MeshRecord } from '../api/types'
import { formatDate } from '../utils/format'
import styles from '../styles/components/MeshTable.module.css'
import { StatusBadge } from './StatusBadge'

export function MeshTable({ meshes }: { meshes: MeshRecord[] }) {
  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
            <th className={styles.num}>Iso level</th>
            <th className={styles.num}>Quality</th>
            <th>Created</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {meshes.map((mesh) => (
            <tr key={mesh.id}>
              <td className={styles.name} title={mesh.name}>{mesh.name}</td>
              <td><StatusBadge status={mesh.status} /></td>
              <td className={styles.num}>{mesh.isoLevel}</td>
              <td className={styles.num}>{Math.round(mesh.quality * 100)}%</td>
              <td>{formatDate(mesh.createdAt)}</td>
              <td className={styles.actions}>
                {mesh.status === MeshStatus.Completed && (
                  <a href={meshFileUrl(mesh.id)} download>Download .obj</a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
