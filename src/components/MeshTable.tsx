import { meshFileUrl } from '../api/scansApi'
import { MeshStatus, type MeshRecord } from '../api/types'
import { formatDate } from '../utils/format'
import { canCancel, canDelete } from '../utils/meshStatus'
import styles from '../styles/components/MeshTable.module.css'
import { ActionMenu } from './ActionMenu'
import { StatusBadge } from './StatusBadge'

interface MeshTableProps {
  meshes: MeshRecord[]
  onCancel: (mesh: MeshRecord) => void
  onDelete: (mesh: MeshRecord) => void
}

export function MeshTable({ meshes, onCancel, onDelete }: MeshTableProps) {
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
              <td>
                <div className={styles.actions}>
                  {mesh.status === MeshStatus.Completed && (
                    <a href={meshFileUrl(mesh.id)} download>Download .obj</a>
                  )}
                  <ActionMenu
                    label={`Actions for ${mesh.name}`}
                    items={[
                      ...(canCancel(mesh) ? [{ label: 'Cancel generation', onSelect: () => onCancel(mesh) }] : []),
                      {
                        label: 'Delete mesh',
                        danger: true,
                        disabled: !canDelete(mesh),
                        onSelect: () => onDelete(mesh),
                      },
                    ]}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
