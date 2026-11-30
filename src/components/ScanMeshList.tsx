import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { fetchMeshes } from '../api/scansApi'
import { MeshStatus, type MeshRecord, type MeshSortField, type MeshStatusName } from '../api/types'
import { useListParams, type SortOption } from '../hooks/useListParams'
import styles from '../styles/components/ScanMeshList.module.css'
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

export function ScanMeshList({ scanId }: { scanId: string }) {
  const list = useListParams({ sorts: MESH_SORTS, defaultSort: 'newest', filters: MESH_FILTERS })
  const { page, pageSize, sort, search, filters, setPage, setSearch, setFilter } = list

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

  const handleSearch = (value: string) => {
    if (value.trim() === search) void refetch()
    else setSearch(value)
  }

  return (
    <section aria-labelledby="mesh-list-title">
      <h2 id="mesh-list-title" className={styles.title}>Meshes</h2>

      <ListToolbar
        actions={
          <>
            <span className="muted">{result ? `${total} ${total === 1 ? 'mesh' : 'meshes'}` : ' '}</span>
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
      >
        <SearchBox
          key={search}
          value={search}
          onSearch={handleSearch}
          placeholder="Search by name"
          label="Search meshes"
          busy={isFetching}
        />
      </ListToolbar>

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
            <MeshTable meshes={result.items} />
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
    </section>
  )
}
