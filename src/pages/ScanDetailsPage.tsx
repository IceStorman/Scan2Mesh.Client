import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { fetchScan, NotFoundError } from '../api/scansApi'
import { MeshStatus, type ScanDetails } from '../api/types'
import { MeshTable } from '../components/MeshTable'
import { formatDate } from '../utils/format'

const POLL_INTERVAL_MS = 5000

const hasActiveJobs = (scan: ScanDetails | undefined) =>
  scan?.meshes.some((m) => m.status === MeshStatus.Pending || m.status === MeshStatus.Processing) ?? false

export function ScanDetailsPage() {
  const { id = '' } = useParams()
  const { data: scan, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ['scan', id],
    queryFn: ({ signal }) => fetchScan(id, signal),
    refetchInterval: (query) => (hasActiveJobs(query.state.data) ? POLL_INTERVAL_MS : false),
  })

  return (
    <main className="page">
      <Link to="/scans" className="back-link">← All scans</Link>

      {error instanceof NotFoundError ? (
        <section className="panel">
          <h1 className="panel-title">Scan not found</h1>
          <p className="muted">There is no scan with ID <span className="mono">{id}</span>.</p>
        </section>
      ) : (
        <>
          {error && <p className="error" role="alert">{error.message}</p>}

          {isPending && <p className="muted">Loading scan…</p>}

          {scan && (
            <>
              <header className="page-header">
                <div>
                  <h1>{scan.name}</h1>
                  <p className="muted subtitle">Uploaded {formatDate(scan.createdAt)}</p>
                </div>
                <div className="page-header-actions">
                  <button type="button" onClick={() => void refetch()} disabled={isFetching}>
                    Refresh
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
