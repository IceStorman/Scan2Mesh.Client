import { Link } from 'react-router'
import { fetchScans } from '../api/scansApi'
import { useResource } from '../hooks/useResource'
import { formatDate } from '../utils/format'

const loadScans = (_: null, signal: AbortSignal) => fetchScans(signal)

export function ScansListPage() {
  const { data: scans, error, loading, refreshing, refresh } = useResource(loadScans, null)

  return (
    <main className="page">
      <header className="page-header">
        <h1>Scans</h1>
        <div className="page-header-actions">
          <button type="button" onClick={refresh} disabled={loading || refreshing}>
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </header>

      {error && <p className="error" role="alert">{error.message}</p>}

      {loading && <p className="muted">Loading scans…</p>}

      {scans && scans.length === 0 && <p className="muted">No scans uploaded yet.</p>}

      {scans && scans.length > 0 && (
        <div className="panel table-wrap">
          <table className="data-table scans-table">
            <thead>
              <tr>
                <th>Name</th>
                <th className="num">Meshes</th>
                <th>Uploaded</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((scan) => (
                <tr key={scan.id}>
                  <td className="truncate">
                    <Link to={`/scans/${scan.id}`}>{scan.name}</Link>
                  </td>
                  <td className="num">{scan.meshCount}</td>
                  <td>{formatDate(scan.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
