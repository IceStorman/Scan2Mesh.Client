import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { fetchScan, NotFoundError } from '../api/scansApi'
import { MeshStatus } from '../api/types'
import { MeshTable } from '../components/MeshTable'
import { useResource } from '../hooks/useResource'
import { formatDate } from '../utils/format'

const POLL_INTERVAL_MS = 5000

const loadScan = (id: string, signal: AbortSignal) => fetchScan(id, signal)

export function ScanDetailsPage() {
  const { id = '' } = useParams()
  const { data: scan, error, loading, refreshing, refresh, reloadSilently } = useResource(loadScan, id)

  const hasActiveJobs =
    scan?.meshes.some((m) => m.status === MeshStatus.Pending || m.status === MeshStatus.Processing) ?? false

  useEffect(() => {
    if (!hasActiveJobs) return
    const timer = setInterval(reloadSilently, POLL_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [hasActiveJobs, reloadSilently])

  return (
    <main className="page">
      <Link to="/" className="back-link">← All scans</Link>

      {error instanceof NotFoundError ? (
        <section className="panel">
          <h1 className="panel-title">Scan not found</h1>
          <p className="muted">There is no scan with ID <span className="mono">{id}</span>.</p>
        </section>
      ) : (
        <>
          {error && <p className="error" role="alert">{error.message}</p>}

          {loading && <p className="muted">Loading scan…</p>}

          {scan && (
            <>
              <header className="page-header">
                <div>
                  <h1>{scan.name}</h1>
                  <p className="muted subtitle">Uploaded {formatDate(scan.createdAt)}</p>
                </div>
                <div className="page-header-actions">
                  <button type="button" onClick={refresh} disabled={refreshing}>
                    {refreshing ? 'Refreshing…' : 'Refresh'}
                  </button>
                </div>
              </header>

              <section className="panel">
                <h2 className="panel-title">Mesh records ({scan.meshes.length})</h2>
                {scan.meshes.length === 0 ? (
                  <p className="muted empty">No meshes yet.</p>
                ) : (
                  <MeshTable meshes={scan.meshes} />
                )}
              </section>
            </>
          )}
        </>
      )}
    </main>
  )
}
