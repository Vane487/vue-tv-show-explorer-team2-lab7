import { computed, shallowRef, watch } from 'vue'
import type { LocationQuery, LocationQueryValue } from 'vue-router'
import { useRoute, useRouter } from 'vue-router'
import { isShowGenre, isShowSortKey } from '../../../entities/show'
import type { ShowGenre, ShowSortKey } from '../../../entities/show'

export interface CatalogFilters {
  search: string
  genre: ShowGenre | null
  sort: ShowSortKey
  page: number
}

const DEFAULT_FILTERS: CatalogFilters = {
  search: '',
  genre: null,
  sort: 'default',
  page: 1,
}

const MAX_SEARCH_LENGTH = 100

type QueryValue = LocationQueryValue | LocationQueryValue[] | undefined

function firstValue(value: QueryValue): string | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null)
}

function parsePage(value: QueryValue): number {
  const page = Number(firstValue(value))

  return Number.isInteger(page) && page >= 1 ? page : DEFAULT_FILTERS.page
}

function parseQuery(query: LocationQuery): CatalogFilters {
  const search = (firstValue(query.q) ?? '').trim().slice(0, MAX_SEARCH_LENGTH)
  const genre = firstValue(query.genre)
  const sort = firstValue(query.sort)

  return {
    search,
    genre: genre && isShowGenre(genre) ? genre : DEFAULT_FILTERS.genre,
    sort: sort && isShowSortKey(sort) ? sort : DEFAULT_FILTERS.sort,
    page: search ? DEFAULT_FILTERS.page : parsePage(query.page),
  }
}

function toQuery(filters: CatalogFilters): Record<string, string> {
  const query: Record<string, string> = {}

  if (filters.search) query.q = filters.search
  if (filters.genre) query.genre = filters.genre
  if (filters.sort !== DEFAULT_FILTERS.sort) query.sort = filters.sort
  if (!filters.search && filters.page !== DEFAULT_FILTERS.page) query.page = String(filters.page)

  return query
}

export function useShowFilters() {
  const route = useRoute()
  const router = useRouter()

  const ownRouteName = route.name
  const filters = shallowRef<CatalogFilters>(parseQuery(route.query))

  watch(
    () => route.query,
    (query) => {
      if (route.name === ownRouteName) {
        filters.value = parseQuery(query)
      }
    },
  )

  function update(patch: Partial<CatalogFilters>): void {
    const next = { ...filters.value, ...patch }

    if (!('page' in patch)) {
      next.page = DEFAULT_FILTERS.page
    }

    void router.push({ query: toQuery(next) })
  }

  const hasActiveFilters = computed(
    () =>
      filters.value.search !== DEFAULT_FILTERS.search ||
      filters.value.genre !== DEFAULT_FILTERS.genre ||
      filters.value.sort !== DEFAULT_FILTERS.sort,
  )

  return {
    filters,
    search: computed(() => filters.value.search),
    genre: computed(() => filters.value.genre),
    sort: computed(() => filters.value.sort),
    page: computed(() => filters.value.page),
    hasActiveFilters,
    setSearch: (search: string) => update({ search }),
    setGenre: (genre: ShowGenre | null) => update({ genre }),
    setSort: (sort: ShowSortKey) => update({ sort }),
    setPage: (page: number) => update({ page }),
    reset: () => void router.push({ query: {} }),
  }
}
