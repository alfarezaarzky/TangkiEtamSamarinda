import { useQuery } from '@tanstack/react-query'
import { getBackend } from '../../lib/backend'
import { stationKeys } from '../../lib/queryKeys'

export function useStations() {
  return useQuery({
    queryKey: stationKeys.list(),
    queryFn: () => getBackend().listStations(),
  })
}

export function useStation(id: string | undefined) {
  return useQuery({
    queryKey: stationKeys.detail(id ?? ''),
    queryFn: async () => {
      if (!id) return null
      return getBackend().getStation(id)
    },
    enabled: Boolean(id),
  })
}

export function useStationHistory(id: string | undefined, limit = 8) {
  return useQuery({
    queryKey: stationKeys.history(id ?? ''),
    queryFn: async () => {
      if (!id) return []
      return getBackend().getStationHistory(id, limit)
    },
    enabled: Boolean(id),
  })
}
