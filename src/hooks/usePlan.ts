import { useMemo, useSyncExternalStore } from 'react'

const K = 'tangki:rencana'
const EVT = 'tangki-rencana'
/** Batas rencana perjalanan: 5 SPBU. */
export const MAX_PLAN = 5

function raw() {
  try {
    return localStorage.getItem(K) ?? '[]'
  } catch {
    return '[]'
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

function write(next: string[]) {
  try {
    localStorage.setItem(K, JSON.stringify(next))
  } catch {
    /* abaikan */
  }
  window.dispatchEvent(new Event(EVT))
}

export function usePlan() {
  const json = useSyncExternalStore(subscribe, raw, () => '[]')
  const ids = useMemo<string[]>(() => {
    try {
      const v: unknown = JSON.parse(json)
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
    } catch {
      return []
    }
  }, [json])
  return {
    ids,
    full: ids.length >= MAX_PLAN,
    has: (id: string) => ids.includes(id),
    add: (id: string) => {
      if (!ids.includes(id) && ids.length < MAX_PLAN) write([...ids, id])
    },
    remove: (id: string) => write(ids.filter((x) => x !== id)),
    move: (id: string, direction: 'up' | 'down') => {
      const index = ids.indexOf(id)
      const target = direction === 'up' ? index - 1 : index + 1
      if (index < 0 || target < 0 || target >= ids.length) return
      const next = [...ids]
      ;[next[index], next[target]] = [next[target], next[index]]
      write(next)
    },
    clear: () => write([]),
  }
}
