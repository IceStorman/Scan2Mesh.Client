export const MeshStatus = {
  Pending: 1,
  Processing: 2,
  Completed: 3,
  Failed: 4,
} as const

export type MeshStatus = (typeof MeshStatus)[keyof typeof MeshStatus]

export interface MeshRecord {
  id: string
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

export interface ScanDetails {
  id: string
  name: string
  createdAt: string
  meshes: MeshRecord[]
}
