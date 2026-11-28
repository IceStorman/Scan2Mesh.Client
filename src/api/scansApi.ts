import type { ListQuery, PagedResult, ScanDetails, ScanSortField, ScanSummary } from './types'

export class NotFoundError extends Error {}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })

  if (response.status === 404) {
    throw new NotFoundError('Not found.')
  }
  if (!response.ok) {
    throw new Error(`Request failed (HTTP ${response.status}).`)
  }

  return (await response.json()) as T
}

export async function fetchScans(
  query: ListQuery<ScanSortField>,
  signal?: AbortSignal,
): Promise<PagedResult<ScanSummary>> {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort,
    order: query.order,
  })
  if (query.search) params.set('search', query.search)

  return getJson<PagedResult<ScanSummary>>(`/api/scans?${params}`, signal)
}

export async function fetchScan(id: string, signal?: AbortSignal): Promise<ScanDetails> {

  return getJson<ScanDetails>(`/api/scans/${encodeURIComponent(id)}`, signal)
}

export function meshFileUrl(meshId: string): string {
  return `/api/meshes/${encodeURIComponent(meshId)}/file`
}
