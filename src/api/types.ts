export const MeshStatus = {
  Pending: 1,
  Processing: 2,
  Completed: 3,
  Failed: 4,
  Cancelled: 5,
  Cancelling: 6,
} as const

export type MeshStatus = (typeof MeshStatus)[keyof typeof MeshStatus]

export interface MeshRecord {
  id: string
  name: string
  status: MeshStatus
  isoLevel: number
  quality: number
  createdAt: string
}

export interface ScanSummary {
  id: string
  name: string
  createdAt: string
  meshCount: number
}

export type SortDirection = 'asc' | 'desc'

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
}

export interface ListQuery<TField extends string> {
  page: number
  pageSize: number
  sort: TField
  order: SortDirection
  search: string
}

export type ScanSortField = 'createdAt' | 'name'

export type MeshSortField = 'createdAt' | 'name' | 'status'

export type MeshStatusName = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'cancelling'

export interface MeshListQuery extends ListQuery<MeshSortField> {
  status: MeshStatusName | null
}
