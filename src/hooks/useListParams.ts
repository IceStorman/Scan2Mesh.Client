import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import type { SortDirection } from '../api/types'

export const DEFAULT_PAGE_SIZES = [20, 50, 100] as const

export interface SortOption<TField extends string> {
  label: string
  field: TField
  order: SortDirection
}

type FilterOptions = Record<string, readonly string[]>

type FilterValues<TFilters extends FilterOptions> = { [K in keyof TFilters]: TFilters[K][number] | null }

interface ListParamsOptions<TKey extends string, TField extends string, TFilters extends FilterOptions> {
  sorts: Record<TKey, SortOption<TField>>
  defaultSort: TKey
  pageSizes?: readonly number[]
  filters?: TFilters
}

function readPage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

function readOneOf<T>(value: T, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value) ? value : fallback
}

export function useListParams<TKey extends string, TField extends string, TFilters extends FilterOptions = FilterOptions>({
  sorts,
  defaultSort,
  pageSizes = DEFAULT_PAGE_SIZES,
  filters,
}: ListParamsOptions<TKey, TField, TFilters>) {
  const [searchParams, setSearchParams] = useSearchParams()
  const defaultPageSize = pageSizes[0]
  const sortKeys = Object.keys(sorts) as TKey[]

  const page = readPage(searchParams.get('page'))
  const pageSize = readOneOf(Number(searchParams.get('pageSize')), pageSizes, defaultPageSize)
  const sortKey = readOneOf(searchParams.get('sort') as TKey, sortKeys, defaultSort)
  const search = searchParams.get('search')?.trim() ?? ''
  const filterValues = Object.fromEntries(
    Object.entries(filters ?? {}).map(([key, allowed]) => [key, readOneOf(searchParams.get(key), allowed, null)]),
  ) as FilterValues<TFilters>

  const setUrlParams = useCallback(
    (changes: Record<string, string | number>, replace = false) => {
      const defaults: Record<string, string | number> = { page: 1, pageSize: defaultPageSize, sort: defaultSort }
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(changes)) {
            if (value === '' || value === defaults[key]) next.delete(key)
            else next.set(key, String(value))
          }
          return next
        },
        { replace },
      )
    },
    [setSearchParams, defaultPageSize, defaultSort],
  )

  const setPage = useCallback((value: number, replace = false) => setUrlParams({ page: value }, replace), [setUrlParams])
  const setPageSize = useCallback((value: number) => setUrlParams({ pageSize: value, page: 1 }), [setUrlParams])
  const setSort = useCallback((value: TKey) => setUrlParams({ sort: value, page: 1 }), [setUrlParams])
  const setSearch = useCallback((value: string) => setUrlParams({ search: value.trim(), page: 1 }), [setUrlParams])
  const setFilter = useCallback(
    <K extends keyof TFilters & string>(key: K, value: TFilters[K][number] | null) =>
      setUrlParams({ [key]: value ?? '', page: 1 }),
    [setUrlParams],
  )

  return {
    page,
    pageSize,
    pageSizes,
    sortKey,
    sort: sorts[sortKey],
    sorts,
    search,
    filters: filterValues,
    setPage,
    setPageSize,
    setSort,
    setSearch,
    setFilter,
  }
}
