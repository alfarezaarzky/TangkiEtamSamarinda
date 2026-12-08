import { useSyncExternalStore } from 'react'

const key = (id: string) => `tangki:foto:${id}`
const EVT = 'tangki-foto'

function read(id: string): string | null {
  try {
    return localStorage.getItem(key(id))
  } catch {
    return null
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVT, cb)
    window.removeEventListener('storage', cb)
  }
}

/** Urutan: foto unggahan petugas, lalu berkas public/foto-spbu/<kode>.jpg, lalu null (ilustrasi). */
export function useStationPhoto(station: { id: string; code?: string | null }): string | null {
  const uploaded = useSyncExternalStore(subscribe, () => read(station.id), () => null)
  return uploaded ?? (station.code ? `/foto-spbu/${station.code}.jpg` : null)
}

export function useHasUploadedPhoto(id: string): boolean {
  return useSyncExternalStore(subscribe, () => read(id) !== null, () => false)
}

export function removePhoto(id: string) {
  try {
    localStorage.removeItem(key(id))
  } catch {
    /* abaikan */
  }
  window.dispatchEvent(new Event(EVT))
}

export async function savePhotoFile(id: string, file: File, maxSide = 1280): Promise<void> {
  if (!file.type.startsWith('image/')) throw new Error('Berkas harus berupa gambar.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran foto maksimal 5 MB.')
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * k)
  canvas.height = Math.round(bmp.height * k)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Browser tidak mendukung pemrosesan gambar.')
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  try {
    localStorage.setItem(key(id), canvas.toDataURL('image/jpeg', 0.82))
  } catch {
    throw new Error('Penyimpanan browser penuh. Hapus foto lain lalu coba lagi.')
  }
  window.dispatchEvent(new Event(EVT))
}
