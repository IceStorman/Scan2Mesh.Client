import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { deleteScan, fetchScan, NotFoundError } from '../api/scansApi'
import { ActionMenu } from '../components/ActionMenu'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EditScanDialog } from '../components/EditScanDialog'
import { GenerateMeshDialog } from '../components/GenerateMeshDialog'
import { ScanMeshList } from '../components/ScanMeshList'
import { formatDate } from '../utils/format'

export function ScanDetailsPage() {
  const { id = '' } = useParams()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [generateOpen, setGenerateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  const { data: scan, error, isPending } = useQuery({
    queryKey: ['scan', id],
    queryFn: ({ signal }) => fetchScan(id, signal),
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
                  <button type="button" className="primary" onClick={() => setGenerateOpen(true)}>
                    + Generate mesh
                  </button>
                  <ActionMenu
                    label="Scan actions"
                    items={[
                      { label: 'Edit scan', onSelect: () => setEditOpen(true) },
                      { label: 'Delete scan', danger: true, onSelect: openDeleteConfirm },
                    ]}
                  />
                </div>
              </header>

              <ScanMeshList scanId={scan.id} />

              <GenerateMeshDialog open={generateOpen} scanId={scan.id} onClose={() => setGenerateOpen(false)} />

              <EditScanDialog open={editOpen} scan={scan} onClose={() => setEditOpen(false)} />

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
                  {scan.meshCount === 1 && ' and its mesh'}
                  {scan.meshCount > 1 && ` and its ${scan.meshCount} meshes`}?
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
