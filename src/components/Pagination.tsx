import styles from '../styles/components/Pagination.module.css'

interface PaginationProps {
  page: number
  pageSize: number
  pageSizes: readonly number[]
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

export function Pagination({ page, pageSize, pageSizes, total, onPageChange, onPageSizeChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <button type="button" className="icon-button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        ←
      </button>

      <span className={styles.range}>
        {from}–{to} of {total}
      </span>

      <button type="button" className="icon-button" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount} aria-label="Next page">
        →
      </button>

      <label className={styles.size}>
        <span className="visually-hidden">Items per page</span>
        <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
          {pageSizes.map((size) => (
            <option key={size} value={size}>
              {size} / page
            </option>
          ))}
        </select>
      </label>
    </nav>
  )
}
