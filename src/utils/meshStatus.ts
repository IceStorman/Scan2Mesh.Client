import { MeshStatus, type MeshRecord } from '../api/types'

export function isInProgress(mesh: MeshRecord) {
  return (
    mesh.status === MeshStatus.Pending ||
    mesh.status === MeshStatus.Processing ||
    mesh.status === MeshStatus.Cancelling
  )
}

export function canCancel(mesh: MeshRecord) {
  return mesh.status === MeshStatus.Pending || mesh.status === MeshStatus.Processing
}

export function canDelete(mesh: MeshRecord) {
  return mesh.status !== MeshStatus.Processing && mesh.status !== MeshStatus.Cancelling
}
