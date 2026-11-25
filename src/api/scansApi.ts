import type { ScanDetails, ScanSummary } from './types'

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

export async function fetchScans(signal?: AbortSignal): Promise<ScanSummary[]> {

  return getJson<ScanSummary[]>('/api/scans', signal)
}

export async function fetchScan(id: string, signal?: AbortSignal): Promise<ScanDetails> {

  return getJson<ScanDetails>(`/api/scans/${encodeURIComponent(id)}`, signal)
}

export function meshFileUrl(meshId: string): string {
  return `/api/meshes/${encodeURIComponent(meshId)}/file`
}
