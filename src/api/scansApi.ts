import type { ListQuery, MeshListQuery, MeshRecord, PagedResult, ScanSortField, ScanSummary } from './types'

export class NotFoundError extends Error {}

interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

async function readErrorMessage(response: Response): Promise<string> {
  const fallback = `Request failed (HTTP ${response.status}).`
  const text = await response.text().catch(() => '')
  if (!text) return fallback

  try {
    const problem = JSON.parse(text) as ProblemDetails | string
    if (typeof problem === 'string') return problem
    if (problem.errors) return Object.values(problem.errors).flat().join(' ')
    return problem.detail ?? problem.title ?? fallback
  } catch {
    return text
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)

  if (response.status === 404) {
    throw new NotFoundError('Not found.')
  }
  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }

  return (await response.json()) as T
}

function toListParams<TField extends string>(query: ListQuery<TField>) {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort,
    order: query.order,
  })
  if (query.search) params.set('search', query.search)
  return params
}

export async function fetchScans(
  query: ListQuery<ScanSortField>,
  signal?: AbortSignal,
): Promise<PagedResult<ScanSummary>> {
  const params = toListParams(query)
  return requestJson<PagedResult<ScanSummary>>(`/api/scans?${params}`, { signal })
}

export async function fetchScan(id: string, signal?: AbortSignal): Promise<ScanSummary> {
  return requestJson<ScanSummary>(`/api/scans/${encodeURIComponent(id)}`, { signal })
}

export async function fetchMeshes(
  scanId: string,
  query: MeshListQuery,
  signal?: AbortSignal,
): Promise<PagedResult<MeshRecord>> {
  const params = toListParams(query)
  if (query.status) params.set('status', query.status)

  return requestJson<PagedResult<MeshRecord>>(`/api/scans/${encodeURIComponent(scanId)}/meshes?${params}`, { signal })
}

export async function uploadScan(name: string, file: File, signal?: AbortSignal): Promise<string> {
  const body = new FormData()
  body.append('fileName', name)
  body.append('inputFile', file)

  return requestJson<string>('/api/scans/upload', { method: 'POST', body, signal })
}

export interface ProcessScanOptions {
  name: string
  isoLevel: number
  quality: number
}

export async function processScan(scanId: string, options: ProcessScanOptions): Promise<string> {
  return requestJson<string>(`/api/scans/${encodeURIComponent(scanId)}/process`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  })
}

export async function updateScan(id: string, name: string): Promise<ScanSummary> {
  return requestJson<ScanSummary>(`/api/scans/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
}

export async function deleteScan(id: string): Promise<string> {
  return requestJson<string>(`/api/scans/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export async function cancelMesh(id: string): Promise<string> {
  return requestJson<string>(`/api/meshes/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
}

export async function deleteMesh(id: string): Promise<string> {
  return requestJson<string>(`/api/meshes/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function meshFileUrl(meshId: string): string {
  return `/api/meshes/${encodeURIComponent(meshId)}/file`
}
