<script setup lang="ts">
import Message from 'primevue/message'
import Skeleton from 'primevue/skeleton'
import { computed, watch } from 'vue'
import {
  ShowCard,
  filterShowsByGenre,
  showRepository,
  sortShows,
  useShows,
} from '../../../entities/show'
import { GenreFilter, ShowSortSelect } from '../../../features/filter-shows'
import { ShowSearch } from '../../../features/search-shows'
import { AppButton } from '../../../shared/ui/AppButton'
import { AppPagination } from '../../../shared/ui/AppPagination'
import { usePrefetchOnIntent } from '../model/usePrefetchOnIntent'
import { useShowFilters } from '../model/useShowFilters'

const SKELETON_COUNT = 12

const {
  search,
  genre,
  sort,
  page,
  hasActiveFilters,
  setSearch,
  setGenre,
  setSort,
  setPage,
  reset,
} = useShowFilters()

const { shows, hasNextPage, status, errorMessage, isLoading, isSearchMode, retry } = useShows(
  () => ({ search: search.value, page: page.value }),
)

const visibleShows = computed(() =>
  sortShows(filterShowsByGenre(shows.value, genre.value), sort.value),
)

const isEmpty = computed(() => status.value === 'success' && visibleShows.value.length === 0)

const summary = computed(() => {
  const count = visibleShows.value.length

  if (isSearchMode.value) {
    return `За запитом «${search.value}» знайдено: ${count}`
  }

  return genre.value
    ? `Жанр ${genre.value}: ${count} на цій сторінці`
    : `Серіалів на сторінці: ${count}`
})

const emptyText = computed(() => {
  if (isSearchMode.value && genre.value) {
    return `Серед результатів пошуку немає серіалів жанру ${genre.value}.`
  }

  if (isSearchMode.value) {
    return 'Спробуйте змінити запит або перевірити написання назви.'
  }

  if (genre.value) {
    return `На цій сторінці каталогу немає серіалів жанру ${genre.value}. Спробуйте наступну сторінку.`
  }

  return 'На цій сторінці каталогу немає серіалів.'
})

const prefetch = usePrefetchOnIntent((id) => showRepository.prefetchShowDetails(id))

watch(page, () => globalThis.scrollTo({ top: 0, behavior: 'smooth' }))
</script>

<template>
  <section
    class="show-catalog"
    aria-labelledby="show-catalog-title"
  >
    <header class="show-catalog__header">
      <h1
        id="show-catalog-title"
        class="show-catalog__title"
      >
        Каталог серіалів
      </h1>
      <p
        v-if="status === 'success'"
        class="show-catalog__summary"
        aria-live="polite"
      >
        {{ summary }}
      </p>
    </header>

    <div class="show-catalog__toolbar">
      <ShowSearch
        class="show-catalog__search"
        :model-value="search"
        @update:model-value="setSearch"
      />
      <GenreFilter
        :model-value="genre"
        @update:model-value="setGenre"
      />
      <ShowSortSelect
        :model-value="sort"
        @update:model-value="setSort"
      />
      <AppButton
        v-if="hasActiveFilters"
        class="show-catalog__reset"
        label="Скинути"
        @click="reset"
      />
    </div>

    <div
      v-if="isLoading"
      class="show-catalog__grid"
      aria-busy="true"
      aria-label="Завантаження серіалів"
    >
      <div
        v-for="index in SKELETON_COUNT"
        :key="index"
        class="show-catalog__skeleton"
      >
        <Skeleton
          height="0"
          class="show-catalog__skeleton-poster"
        />
        <Skeleton
          width="80%"
          height="1rem"
        />
        <Skeleton
          width="50%"
          height="0.8rem"
        />
      </div>
    </div>

    <div
      v-else-if="status === 'error'"
      class="show-catalog__state"
      role="alert"
    >
      <Message
        severity="error"
        :closable="false"
      >
        {{ errorMessage ?? 'Не вдалося завантажити серіали.' }}
      </Message>
      <AppButton
        label="Спробувати ще раз"
        @click="retry"
      />
    </div>

    <div
      v-else-if="isEmpty"
      class="show-catalog__state"
    >
      <p class="show-catalog__empty-title">
        Серіалів не знайдено
      </p>
      <p class="show-catalog__empty-text">
        {{ emptyText }}
      </p>
      <AppButton
        v-if="hasActiveFilters"
        label="Скинути фільтри"
        @click="reset"
      />
    </div>

    <ul
      v-else
      class="show-catalog__grid"
    >
      <li
        v-for="show in visibleShows"
        :key="show.id"
      >
        <ShowCard
          :show="show"
          :to="{ name: 'show-details', params: { id: show.id } }"
          @intent="prefetch.start"
          @intent-end="prefetch.cancel"
        />
      </li>
    </ul>

    <AppPagination
      v-if="!isSearchMode && status !== 'error'"
      class="show-catalog__pagination"
      :page="page"
      :has-next="hasNextPage"
      :disabled="isLoading"
      @change="setPage"
    />
  </section>
</template>

<style scoped lang="scss">
.show-catalog {
  display: grid;
  gap: 24px;
}

.show-catalog__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
}

.show-catalog__title {
  margin: 0;
  color: var(--text-primary);
  font-size: clamp(1.75rem, 4vw, 2.5rem);
}

.show-catalog__summary {
  margin: 0;
  color: var(--text-secondary);
}

.show-catalog__toolbar {
  display: grid;
  grid-template-columns: minmax(220px, 2fr) minmax(160px, 1fr) minmax(190px, 1fr) auto;
  align-items: end;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  background: var(--bg-surface);
}

.show-catalog__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    display: flex;

    > * {
      flex: 1;
    }
  }
}

.show-catalog__skeleton {
  display: grid;
  gap: 10px;
}

.show-catalog__skeleton-poster {
  aspect-ratio: 210 / 295;
  height: auto !important;
  border-radius: 18px;
}

.show-catalog__state {
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 48px 16px;
  border: 1px dashed var(--border-subtle);
  border-radius: 20px;
  background: var(--bg-surface);
  text-align: center;
}

.show-catalog__empty-title {
  margin: 0;
  color: var(--text-primary);
  font-size: 1.2rem;
  font-weight: 700;
}

.show-catalog__empty-text {
  max-width: 480px;
  margin: 0;
  color: var(--text-secondary);
}

.show-catalog__pagination {
  margin-top: 8px;
}

@media (max-width: 900px) {
  .show-catalog__toolbar {
    grid-template-columns: 1fr 1fr;
  }

  .show-catalog__search {
    grid-column: 1 / -1;
  }
}

@media (max-width: 480px) {
  .show-catalog__toolbar {
    grid-template-columns: 1fr;
    padding: 16px;
  }

  .show-catalog__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
</style>
