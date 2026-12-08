import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getBackend } from '../lib/backend'
import { stationKeys } from '../lib/queryKeys'

/**
 * Berlangganan perubahan stasiun/stok. Setiap event memicu invalidasi cache
 * sehingga kartu publik dan halaman detail ikut berubah tanpa memuat ulang.
 */
export function useRealtime(): void {
  const queryClient = useQueryClient()

  useEffect(() => {
    const backend = getBackend()
    const unsubscribe = backend.subscribe(() => {
      void queryClient.invalidateQueries({ queryKey: stationKeys.all })
    })
    return unsubscribe
  }, [queryClient])
}
