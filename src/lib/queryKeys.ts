export const stationKeys = {
  all: ['stations'] as const,
  list: () => [...stationKeys.all, 'list'] as const,
  detail: (id: string) => [...stationKeys.all, 'detail', id] as const,
  history: (id: string) => [...stationKeys.all, 'history', id] as const,
  admin: () => [...stationKeys.all, 'admin'] as const,
}
