import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { fetchScans } from '../api/scansApi'
import type { ScanSortField } from '../api/types'
import { AddScanDialog } from '../components/AddScanDialog'
import { ListToolbar } from '../components/ListToolbar'
import { Pagination } from '../components/Pagination'
import { ScanRow } from '../components/ScanRow'
import { SearchBox } from '../components/SearchBox'
import { SortSelect } from '../components/SortSelect'
import { useListParams, type SortOption } from '../hooks/useListParams'
import styles from '../styles/pages/ScansListPage.module.css'

const SCAN_SORTS = {
  newest: { label: 'Newest first', field: 'createdAt', order: 'desc' },
  oldest: { label: 'Oldest first', field: 'createdAt', order: 'asc' },
  name: { label: 'Name A–Z', field: 'name', order: 'asc' },
} satisfies Record<string, SortOption<ScanSortField>>

export function ScansListPage() {
  const [addOpen, setAddOpen] = useState(false)
  const list = useListParams({ sorts: SCAN_SORTS, defaultSort: 'newest' })
  const { page, pageSize, sort, search, setPage, setSearch } = list

  const query = { page, pageSize, sort: sort.field, order: sort.order, search }

  const { data: result, error, isPending, isFetching, isPlaceholderData, refetch } = useQuery({
    queryKey: ['scans', query],
    queryFn: ({ signal }) => fetchScans(query, signal),
    placeholderData: keepPreviousData,
  })

  const handleSearch = (value: string) => {
    if (value.trim() === search) void refetch()
    else setSearch(value)
  }

  const total = result?.totalCount ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    if (result && !isPlaceholderData && page > pageCount) setPage(pageCount, true)
  }, [result, isPlaceholderData, page, pageCount, setPage])

  return (
    <main className="page">
      <header className="page-header">
        <h1>Scans</h1>
        <button type="button" className="primary" onClick={() => setAddOpen(true)}>
          + Add scan
        </button>
      </header>

      <ListToolbar
        actions={
          <>
            <span className="muted">{result ? `${total} ${total === 1 ? 'scan' : 'scans'}` : ' '}</span>
            <SortSelect value={list.sortKey} options={list.sorts} onChange={list.setSort} label="Sort scans" />
          </>
        }
      >
        <SearchBox
          key={search}
          value={search}
          onSearch={handleSearch}
          placeholder="Search by name"
          label="Search scans"
          busy={isFetching}
        />
      </ListToolbar>

      {error && <p className="error" role="alert">{error.message}</p>}

      {isPending && <p className="muted">Loading scans…</p>}

      {result && total === 0 && (
        <div className={`panel ${styles.emptyState}`}>
          <p>{search ? `No scans match “${search}”.` : 'No scans uploaded yet.'}</p>
        </div>
      )}

      {result && result.items.length > 0 && (
        <>
          <ul className={styles.list} aria-busy={isFetching}>
            {result.items.map((scan) => (
              <ScanRow key={scan.id} scan={scan} />
            ))}
          </ul>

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

      <AddScanDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </main>
  )
}
