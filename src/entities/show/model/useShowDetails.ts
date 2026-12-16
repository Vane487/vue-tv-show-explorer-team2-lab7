import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { isAbortError } from '../../../shared/api'
import { showRepository } from '../api/showRepository'
import type { CastMember, Episode, Show } from './types'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Не вдалося завантажити дані серіалу.'
}

export function useShowDetails(showId: Ref<number | null>) {
  const show = ref<Show | null>(null)
  const cast = ref<CastMember[]>([])
  const episodes = ref<Episode[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  let controller: AbortController | null = null

  function resetState(): void {
    show.value = null
    cast.value = []
    episodes.value = []
    error.value = null
    isLoading.value = false
  }

  async function load(): Promise<void> {
    controller?.abort()

    const id = showId.value

    if (!id) {
      resetState()

      return
    }

    const currentController = new AbortController()

    controller = currentController
    isLoading.value = true
    error.value = null

    try {
      const [showData, castData, episodesData] = await Promise.all([
        showRepository.getShowById(id, { signal: currentController.signal }),
        showRepository.getShowCast(id, { signal: currentController.signal }),
        showRepository.getShowEpisodes(id, { signal: currentController.signal }),
      ])

      show.value = showData
      cast.value = castData
      episodes.value = episodesData
    } catch (requestError) {
      if (!isAbortError(requestError)) {
        resetState()
        error.value = getErrorMessage(requestError)
      }
    } finally {
      if (controller === currentController) {
        isLoading.value = false
        controller = null
      }
    }
  }

  watch(showId, () => {
    void load()
  }, { immediate: true })

  onBeforeUnmount(() => {
    controller?.abort()
  })

  return {
    show,
    cast,
    episodes,
    isLoading,
    error,
    retry: load,
  }
}