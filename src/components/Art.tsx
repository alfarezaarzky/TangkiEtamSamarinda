import type { Station } from '../lib/backend/types'

/**
 * Monogram stasiun: dua huruf awal nama, serif besar, warna tinta.
 * Pengganti ilustrasi vektor lama — tenang, tanpa tema warna per SPBU.
 */
export function StationArt({ station, bg = false }: { station: Station; bg?: boolean }) {
  const initials = station.name
    .replace(/^SPBU(\sCOCO)?\s(Pertamina\s)?/i, '')
    .split(/\s+/)
    .filter((w) => /[a-z0-9]/i.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')

  return (
    <span className={`station-monogram${bg ? ' station-monogram--bg' : ''}`} role="img" aria-label={`Monogram ${station.name}`}>
      {initials || 'SP'}
    </span>
  )
}
