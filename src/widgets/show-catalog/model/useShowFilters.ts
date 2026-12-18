import { computed, shallowRef, watch } from 'vue'
import type { LocationQuery, LocationQueryValue } from 'vue-router'
import { useRoute, useRouter } from 'vue-router'

export interface CatalogFilters {
  page: number
}

const DEFAULT_FILTERS: CatalogFilters = {
  page: 1,
}

type QueryValue = LocationQueryValue | LocationQueryValue[] | undefined

function firstValue(value: QueryValue): string | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null)
}

function parsePage(value: QueryValue): number {
  const page = Number(firstValue(value))

  return Number.isInteger(page) && page >= 1 ? page : DEFAULT_FILTERS.page
}

function parseQuery(query: LocationQuery): CatalogFilters {
  return {
    page: parsePage(query.page),
  }
}

function toQuery(filters: CatalogFilters): Record<string, string> {
  const query: Record<string, string> = {}

  if (filters.page !== DEFAULT_FILTERS.page) {
    query.page = String(filters.page)
  }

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

    void router.push({ query: toQuery(next) })
  }

  return {
    filters,
    page: computed(() => filters.value.page),
    setPage: (page: number) => update({ page }),
  }
}
