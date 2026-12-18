import { getJson, isHttpError } from '../../../shared/api'
import type { RequestOptions } from '../../../shared/api'
import { TVMAZE_API_URL } from '../../../shared/config'
import type { CastMember, Episode, Show, ShowsPage } from '../model/types'
import type { CastDto, EpisodeDto, SearchResultDto, ShowDto } from './dto'
import { mapCastMember, mapEpisode, mapShow } from './mappers'

/** Скільки часу відповідь вважається свіжою (мс). */
const CACHE_TTL = 5 * 60 * 1000

interface CacheEntry {
  promise: Promise<unknown>
  expiresAt: number
}

const cache = new Map<string, CacheEntry>()

/**
 * Один спільний запит на ресурс: повторні виклики (повернення на сторінку,
 * prefetch при наведенні) не роблять зайвих HTTP-запитів.
 * Невдалі запити з кешу видаляються, щоб «Спробувати ще раз» реально повторював запит.
 */
function cachedGet<T>(path: string): Promise<T> {
  const now = Date.now()
  const cached = cache.get(path)

  if (cached && cached.expiresAt > now) {
    return cached.promise as Promise<T>
  }

  const promise = getJson<T>(`${TVMAZE_API_URL}${path}`)
  cache.set(path, { promise, expiresAt: now + CACHE_TTL })
  promise.catch(() => cache.delete(path))

  return promise
}

/**
 * Запит у кеші спільний для кількох компонентів, тому його не можна скасувати напряму.
 * Скасовується лише очікування конкретного виклику.
 */
function withSignal<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) {
    return promise
  }

  if (signal.aborted) {
    return Promise.reject(new DOMException('Запит скасовано', 'AbortError'))
  }

  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Запит скасовано', 'AbortError'))

    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort))
  })
}

function get<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return withSignal(cachedGet<T>(path), options.signal)
}

export const showRepository = {
  /**
   * Сторінка каталогу. У TVmaze сторінки нумеруються з 0 і містять до 250 серіалів,
   * у застосунку — з 1. Неіснуюча сторінка повертає 404, це не помилка, а кінець списку.
   */
  async getShowsPage(page: number, options?: RequestOptions): Promise<ShowsPage> {
    try {
      const dtos = await get<ShowDto[]>(`/shows?page=${page - 1}`, options)

      return { shows: dtos.map(mapShow), page, hasNextPage: dtos.length > 0 }
    } catch (error) {
      if (isHttpError(error, 404)) {
        return { shows: [], page, hasNextPage: false }
      }

      throw error
    }
  },

  /** Пошук за назвою. TVmaze повертає до 10 результатів без пагінації. */
  async searchShows(query: string, options?: RequestOptions): Promise<Show[]> {
    const dtos = await get<SearchResultDto[]>(
      `/search/shows?q=${encodeURIComponent(query)}`,
      options,
    )

    return dtos.map((result) => mapShow(result.show))
  },

  async getShowById(id: number, options?: RequestOptions): Promise<Show> {
    return mapShow(await get<ShowDto>(`/shows/${id}`, options))
  },

  async getShowCast(id: number, options?: RequestOptions): Promise<CastMember[]> {
    const dtos = await get<CastDto[]>(`/shows/${id}/cast`, options)

    return dtos.map(mapCastMember)
  },

  async getShowEpisodes(id: number, options?: RequestOptions): Promise<Episode[]> {
    const dtos = await get<EpisodeDto[]>(`/shows/${id}/episodes`, options)

    return dtos.map(mapEpisode)
  },

  async prefetchShowDetails(id: number): Promise<void> {
    await Promise.allSettled([
      cachedGet<ShowDto>(`/shows/${id}`),
      cachedGet<CastDto[]>(`/shows/${id}/cast`),
    ])
  },
}

export type ShowRepository = typeof showRepository
