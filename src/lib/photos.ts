import { useEffect, useSyncExternalStore, useState } from 'react'
import { supabase } from './supabase'

const key = (id: string) => `tangki:foto:${id}`
const EVT = 'tangki-foto'
const BUCKET = 'station-photos'
const revisions = new Map<string, string>()

function readLocalPhoto(id: string): string | null {
  try {
    return localStorage.getItem(key(id))
  } catch {
    return null
  }
}

function photoRevision(id: string): string {
  return revisions.get(id) ?? ''
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVT, cb)
    window.removeEventListener('storage', cb)
  }
}

/** Foto tersimpan di Supabase, lalu lokal/demo, lalu berkas publik berdasarkan kode. */
export function useStationPhoto(station: { id: string; code?: string | null }): string | null {
  const uploaded = useSyncExternalStore(
    subscribe,
    () => readLocalPhoto(station.id),
    () => null,
  )
  const revision = useSyncExternalStore(
    subscribe,
    () => photoRevision(station.id),
    () => '',
  )
  if (supabase) {
    const url = supabase.storage.from(BUCKET).getPublicUrl(`${station.id}.jpg`).data.publicUrl
    return revision ? `${url}?v=${revision}` : url
  }
  return uploaded ?? (station.code ? `/foto-spbu/${station.code}.jpg` : null)
}

export function useStationPhotoStatus(id: string): {
  uploaded: boolean
  error: string | null
} {
  const localPhoto = useSyncExternalStore(
    subscribe,
    () => readLocalPhoto(id),
    () => null,
  )
  const revision = useSyncExternalStore(
    subscribe,
    () => photoRevision(id),
    () => '',
  )
  const [remoteStatus, setRemoteStatus] = useState<{
    id: string
    uploaded: boolean
    error: string | null
  }>({ id: '', uploaded: false, error: null })

  useEffect(() => {
    if (!supabase) return
    let active = true
    void (async () => {
      try {
        const { data, error } = await supabase.storage
          .from(BUCKET)
          .list('', { search: `${id}.jpg`, limit: 1 })
        if (error) throw new Error(error.message)
        if (active) {
          setRemoteStatus({
            id,
            uploaded: data.some((file) => file.name === `${id}.jpg`),
            error: null,
          })
        }
      } catch (error) {
        if (active) {
          setRemoteStatus({
            id,
            uploaded: false,
            error: error instanceof Error ? error.message : 'Gagal memeriksa foto SPBU.',
          })
        }
      }
    })()
    return () => {
      active = false
    }
  }, [id, revision])

  const status = remoteStatus.id === id ? remoteStatus : null
  return {
    uploaded: Boolean(localPhoto) || Boolean(status?.uploaded),
    error: status?.error ?? null,
  }
}

export async function removePhoto(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.storage.from(BUCKET).remove([`${id}.jpg`])
    if (error) throw new Error(`Gagal menghapus foto SPBU: ${error.message}`)
    revisions.set(id, String(Date.now()))
  } else {
    try {
      localStorage.removeItem(key(id))
    } catch {
      throw new Error('Gagal menghapus foto dari penyimpanan perangkat.')
    }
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
  bmp.close()
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) =>
        result
          ? resolve(result)
          : reject(new Error('Gagal memproses foto. Coba berkas gambar lain.')),
      'image/jpeg',
      0.82,
    )
  })

  if (supabase) {
    const { error } = await supabase.storage.from(BUCKET).upload(`${id}.jpg`, blob, {
      cacheControl: '0',
      contentType: 'image/jpeg',
      upsert: true,
    })
    if (error) throw new Error(`Gagal mengunggah foto ke penyimpanan publik: ${error.message}`)
    revisions.set(id, String(Date.now()))
  } else {
    try {
      localStorage.setItem(key(id), canvas.toDataURL('image/jpeg', 0.82))
    } catch {
      throw new Error('Penyimpanan browser penuh. Hapus foto lain lalu coba lagi.')
    }
  }
  window.dispatchEvent(new Event(EVT))
}
