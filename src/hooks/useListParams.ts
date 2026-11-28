import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import type { SortDirection } from '../api/types'

export const DEFAULT_PAGE_SIZES = [20, 50, 100] as const

export interface SortOption<TField extends string> {
  label: string
  field: TField
  order: SortDirection
}

interface ListParamsOptions<TKey extends string, TField extends string> {
  sorts: Record<TKey, SortOption<TField>>
  defaultSort: TKey
  pageSizes?: readonly number[]
}

function readPositiveInt(value: string | null, fallback: number) {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : fallback
}

export function useListParams<TKey extends string, TField extends string>({
  sorts,
  defaultSort,
  pageSizes = DEFAULT_PAGE_SIZES,
}: ListParamsOptions<TKey, TField>) {
  const [searchParams, setSearchParams] = useSearchParams()

  const defaultPageSize = pageSizes[0]
  const sizeParam = readPositiveInt(searchParams.get('size'), defaultPageSize)
  const pageSize = pageSizes.includes(sizeParam) ? sizeParam : defaultPageSize
  const page = readPositiveInt(searchParams.get('page'), 1)
  const sortParam = searchParams.get('sort')
  const sortKey = sortParam !== null && Object.keys(sorts).includes(sortParam) ? (sortParam as TKey) : defaultSort
  const search = searchParams.get('q')?.trim() ?? ''

  const update = useCallback(
    (changes: Record<string, string | number>, replace = false) => {
      const defaults: Record<string, string | number> = { page: 1, size: defaultPageSize, sort: defaultSort, q: '' }
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(changes)) {
            if (value === defaults[key]) next.delete(key)
            else next.set(key, String(value))
          }
          return next
        },
        { replace },
      )
    },
    [setSearchParams, defaultPageSize, defaultSort],
  )

  const setPage = useCallback((value: number, replace = false) => update({ page: value }, replace), [update])
  const setPageSize = useCallback((value: number) => update({ size: value, page: 1 }), [update])
  const setSort = useCallback((value: TKey) => update({ sort: value, page: 1 }), [update])
  const setSearch = useCallback((value: string) => update({ q: value.trim(), page: 1 }), [update])

  return {
    search,
    setSearch,
    page,
    pageSize,
    pageSizes,
    sortKey,
    sort: sorts[sortKey],
    sorts,
    setPage,
    setPageSize,
    setSort,
  }
}
