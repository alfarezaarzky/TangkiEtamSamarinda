import type { Station } from '../lib/backend/types'
import { StationArt } from './Art'

/** Monogram stasiun untuk sisi petugas. Foto per-SPBU tidak lagi ditampilkan. */
export function StationVisual({ station, bg = false }: { station: Station; bg?: boolean }) {
  return <StationArt station={station} bg={bg} />
}
