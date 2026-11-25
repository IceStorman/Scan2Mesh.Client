import { meshFileUrl } from '../api/scansApi'
import { MeshStatus, type MeshRecord } from '../api/types'
import { formatDate } from '../utils/format'
import { StatusBadge } from './StatusBadge'

export function MeshTable({ meshes }: { meshes: MeshRecord[] }) {
  return (
    <div className="table-wrap">
      <table className="data-table mesh-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Status</th>
            <th className="num">Iso level</th>
            <th className="num">Quality</th>
            <th>Created</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {meshes.map((mesh) => (
            <tr key={mesh.id}>
              <td className="mono" title={mesh.id}>{mesh.id.slice(0, 8)}</td>
              <td><StatusBadge status={mesh.status} /></td>
              <td className="num">{mesh.isoLevel}</td>
              <td className="num">{Math.round(mesh.quality * 100)}%</td>
              <td>{formatDate(mesh.createdAt)}</td>
              <td className="actions">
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
