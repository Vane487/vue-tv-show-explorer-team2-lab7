import { onScopeDispose } from 'vue'

export function usePrefetchOnIntent(prefetch: (id: number) => Promise<void>, delay = 200) {
  const prefetched = new Set<number>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let pendingId: number | null = null

  function cancel(id?: number): void {
    if (id === undefined || id === pendingId) {
      clearTimeout(timer)
      pendingId = null
    }
  }

  function start(id: number): void {
    if (prefetched.has(id) || id === pendingId) {
      return
    }

    cancel()
    pendingId = id
    timer = setTimeout(() => {
      pendingId = null
      prefetched.add(id)
      void prefetch(id)
    }, delay)
  }

  onScopeDispose(() => cancel())

  return { start, cancel }
}
