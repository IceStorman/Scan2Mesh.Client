import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { deleteScan, fetchScan, NotFoundError } from '../api/scansApi'
import { MeshStatus, type ScanDetails } from '../api/types'
import { ActionMenu } from '../components/ActionMenu'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { MeshTable } from '../components/MeshTable'
import { formatDate } from '../utils/format'

const POLL_INTERVAL_MS = 5000

const hasActiveJobs = (scan: ScanDetails | undefined) =>
  scan?.meshes.some((m) => m.status === MeshStatus.Pending || m.status === MeshStatus.Processing) ?? false

export function ScanDetailsPage() {
  const { id = '' } = useParams()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const { data: scan, error, isPending } = useQuery({
    queryKey: ['scan', id],
    queryFn: ({ signal }) => fetchScan(id, signal),
    refetchInterval: (query) => (hasActiveJobs(query.state.data) ? POLL_INTERVAL_MS : false),
  })

  const leaveDeletedScan = async () => {
    setConfirmDeleteOpen(false)
    queryClient.removeQueries({ queryKey: ['scan', id] })
    await queryClient.invalidateQueries({ queryKey: ['scans'] })
    navigate('/scans', { replace: true })
  }

  const removeScan = useMutation({
    mutationFn: () => deleteScan(id),
    onSuccess: leaveDeletedScan,
    onError: (e) => {
      if (e instanceof NotFoundError) void leaveDeletedScan()
    },
  })

  const openDeleteConfirm = () => {
    removeScan.reset()
    setConfirmDeleteOpen(true)
  }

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
                  <ActionMenu
                    label="Scan actions"
                    items={[{ label: 'Delete scan', danger: true, onSelect: openDeleteConfirm }]}
                  />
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

              <ConfirmDialog
                open={confirmDeleteOpen}
                title="Delete scan"
                confirmLabel="Delete"
                busyLabel="Deleting…"
                busy={removeScan.isPending}
                error={removeScan.error && !(removeScan.error instanceof NotFoundError) ? removeScan.error.message : null}
                onConfirm={() => removeScan.mutate()}
                onClose={() => setConfirmDeleteOpen(false)}
              >
                <p>
                  Delete <strong>{scan.name}</strong>
                  {scan.meshes.length === 1 && ' and its mesh'}
                  {scan.meshes.length > 1 && ` and its ${scan.meshes.length} meshes`}?
                </p>
                <p className="muted">The uploaded archive and all generated .obj files will be removed. This can't be undone.</p>
              </ConfirmDialog>
            </>
          )}
        </>
      )}
    </main>
  )
}
