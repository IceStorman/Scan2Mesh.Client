import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { deleteMesh, fetchMeshes, NotFoundError } from '../api/scansApi'
import { MeshStatus, type MeshRecord, type MeshSortField, type MeshStatusName } from '../api/types'
import { useListParams, type SortOption } from '../hooks/useListParams'
import styles from '../styles/components/ScanMeshList.module.css'
import { ConfirmDialog } from './ConfirmDialog'
import { FilterSelect } from './FilterSelect'
import { ListToolbar } from './ListToolbar'
import { MeshTable } from './MeshTable'
import { Pagination } from './Pagination'
import { SearchBox } from './SearchBox'
import { SortSelect } from './SortSelect'

const POLL_INTERVAL_MS = 5000

const MESH_SORTS = {
  newest: { label: 'Newest first', field: 'createdAt', order: 'desc' },
  oldest: { label: 'Oldest first', field: 'createdAt', order: 'asc' },
  name: { label: 'Name A–Z', field: 'name', order: 'asc' },
  status: { label: 'Status', field: 'status', order: 'asc' },
} satisfies Record<string, SortOption<MeshSortField>>

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
] as const satisfies readonly { value: MeshStatusName; label: string }[]

const MESH_FILTERS = { status: STATUS_OPTIONS.map((option) => option.value) }

const hasActiveJobs = (meshes: MeshRecord[] | undefined) =>
  meshes?.some((m) => m.status === MeshStatus.Pending || m.status === MeshStatus.Processing) ?? false

function describeMeshDeletion(mesh: MeshRecord) {
  switch (mesh.status) {
    case MeshStatus.Pending:
      return "Its generation hasn't started yet and will be cancelled. This can't be undone."
    case MeshStatus.Completed:
      return "The generated .obj file will be removed. This can't be undone."
    default:
      return "This can't be undone."
  }
}

export function ScanMeshList({ scanId }: { scanId: string }) {
  const list = useListParams({ sorts: MESH_SORTS, defaultSort: 'newest', filters: MESH_FILTERS })
  const { page, pageSize, sort, search, filters, setPage, setSearch, setFilter } = list
  const queryClient = useQueryClient()
  const [meshToDelete, setMeshToDelete] = useState<MeshRecord | null>(null)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const query = { page, pageSize, sort: sort.field, order: sort.order, search, status: filters.status }

  const { data: result, error, isPending, isFetching, isPlaceholderData, refetch } = useQuery({
    queryKey: ['scan', scanId, 'meshes', query],
    queryFn: ({ signal }) => fetchMeshes(scanId, query, signal),
    placeholderData: keepPreviousData,
    refetchInterval: (q) => (hasActiveJobs(q.state.data?.items) ? POLL_INTERVAL_MS : false),
  })

  const total = result?.totalCount ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const filtered = search !== '' || filters.status !== null

  useEffect(() => {
    if (result && !isPlaceholderData && page > pageCount) setPage(pageCount, true)
  }, [result, isPlaceholderData, page, pageCount, setPage])

  const closeDeleteConfirm = () => setConfirmDeleteOpen(false)

  const finishMeshDeletion = async () => {
    closeDeleteConfirm()
    await queryClient.invalidateQueries({ queryKey: ['scan', scanId] })
  }

  const removeMesh = useMutation({
    mutationFn: (meshId: string) => deleteMesh(meshId),
    onSuccess: finishMeshDeletion,
    onError: (e) => {
      if (e instanceof NotFoundError) void finishMeshDeletion()
    },
  })

  const openDeleteConfirm = (mesh: MeshRecord) => {
    removeMesh.reset()
    setMeshToDelete(mesh)
    setConfirmDeleteOpen(true)
  }

  const handleSearch = (value: string) => {
    if (value.trim() === search) void refetch()
    else setSearch(value)
  }

  return (
    <section aria-labelledby="mesh-list-title">
      <h2 id="mesh-list-title" className={styles.title}>Meshes</h2>

      <ListToolbar
        search={
          <SearchBox
            key={search}
            value={search}
            onSearch={handleSearch}
            placeholder="Search by name"
            label="Search meshes"
            busy={isFetching}
          />
        }
        summary={result && `${total} ${total === 1 ? 'mesh' : 'meshes'}`}
        controls={
          <>
            <FilterSelect
              value={filters.status}
              options={STATUS_OPTIONS}
              onChange={(value) => setFilter('status', value)}
              allLabel="All statuses"
              label="Filter by status"
            />
            <SortSelect value={list.sortKey} options={list.sorts} onChange={list.setSort} label="Sort meshes" />
          </>
        }
      />

      {error && <p className="error" role="alert">{error.message}</p>}

      {isPending && <p className="muted">Loading meshes…</p>}

      {result && total === 0 && (
        <div className={`panel ${styles.emptyState}`}>
          <p>{filtered ? 'No meshes match the current search or filter.' : 'No meshes generated yet.'}</p>
        </div>
      )}

      {result && result.items.length > 0 && (
        <>
          <div className="panel" aria-busy={isFetching}>
            <MeshTable meshes={result.items} onDelete={openDeleteConfirm} />
          </div>

          <Pagination
            page={page}
            pageSize={pageSize}
            pageSizes={list.pageSizes}
            total={total}
            onPageChange={setPage}
            onPageSizeChange={list.setPageSize}
          />
        </>
      )}

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete mesh"
        confirmLabel="Delete"
        busyLabel="Deleting…"
        busy={removeMesh.isPending}
        error={removeMesh.error && !(removeMesh.error instanceof NotFoundError) ? removeMesh.error.message : null}
        onConfirm={() => meshToDelete && removeMesh.mutate(meshToDelete.id)}
        onClose={closeDeleteConfirm}
      >
        <p>
          Delete <strong>{meshToDelete?.name}</strong>?
        </p>
        {meshToDelete && <p className="muted">{describeMeshDeletion(meshToDelete)}</p>}
      </ConfirmDialog>
    </section>
  )
}
