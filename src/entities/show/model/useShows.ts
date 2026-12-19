import { computed, onScopeDispose, shallowRef, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { isAbortError, isHttpError } from '../../../shared/api'
import { showRepository } from '../api/showRepository'
import type { Show } from './types'

export interface ShowsQuery {
  search: string
  page: number
}

export type RequestStatus = 'idle' | 'loading' | 'error' | 'success'

function toErrorMessage(error: unknown): string {
  if (isHttpError(error, 429)) {
    return 'Забагато запитів до TVmaze. Зачекайте кілька секунд і спробуйте ще раз.'
  }

  if (isHttpError(error) && error.status >= 500) {
    return 'Сервер TVmaze тимчасово недоступний. Спробуйте трохи пізніше.'
  }

  if (isHttpError(error)) {
    return `Не вдалося завантажити серіали (код ${error.status}).`
  }

  return 'Не вдалося підключитися до TVmaze. Перевірте інтернет-з’єднання.'
}

export function useShows(query: MaybeRefOrGetter<ShowsQuery>) {
  const shows = shallowRef<Show[]>([])
  const hasNextPage = shallowRef(false)
  const status = shallowRef<RequestStatus>('idle')
  const errorMessage = shallowRef<string | null>(null)

  let controller: AbortController | null = null

  const isSearchMode = computed(() => toValue(query).search.trim().length > 0)

  async function load(): Promise<void> {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller
    const { search, page } = toValue(query)
    const term = search.trim()

    status.value = 'loading'
    errorMessage.value = null

    try {
      if (term) {
        shows.value = await showRepository.searchShows(term, { signal })
        hasNextPage.value = false
      } else {
        const result = await showRepository.getShowsPage(page, { signal })
        shows.value = result.shows
        hasNextPage.value = result.hasNextPage
      }

      status.value = 'success'
    } catch (error) {
      if (isAbortError(error)) {
        return
      }

      shows.value = []
      hasNextPage.value = false
      status.value = 'error'
      errorMessage.value = toErrorMessage(error)
    }
  }

  const requestKey = computed(() => {
    const { search, page } = toValue(query)
    const term = search.trim()

    return term ? `search:${term.toLowerCase()}` : `page:${page}`
  })

  watch(requestKey, () => void load(), { immediate: true })

  onScopeDispose(() => controller?.abort())

  return {
    shows,
    hasNextPage,
    status,
    errorMessage,
    isSearchMode,
    isLoading: computed(() => status.value === 'loading'),
    retry: load,
  }
}
