<script setup lang="ts">
import Message from 'primevue/message'
import Skeleton from 'primevue/skeleton'
import { computed, watch } from 'vue'
import { ShowCard, useShows } from '../../../entities/show'
import { AppButton } from '../../../shared/ui/AppButton'
import { AppPagination } from '../../../shared/ui/AppPagination'
import { useShowFilters } from '../model/useShowFilters'

const SKELETON_COUNT = 12

const { page, setPage } = useShowFilters()

const { shows, hasNextPage, status, errorMessage, isLoading, retry } = useShows(() => ({
  search: '',
  page: page.value,
}))

const isEmpty = computed(() => status.value === 'success' && shows.value.length === 0)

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
        v-if="status === 'success' && shows.length"
        class="show-catalog__summary"
      >
        Показано {{ shows.length }} серіалів
      </p>
    </header>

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
        На цій сторінці каталогу немає серіалів.
      </p>
    </div>

    <ul
      v-else
      class="show-catalog__grid"
    >
      <li
        v-for="show in shows"
        :key="show.id"
      >
        <ShowCard
          :show="show"
          :to="{ name: 'show-details', params: { id: show.id } }"
        />
      </li>
    </ul>

    <AppPagination
      v-if="status !== 'error'"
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
  color: #202942;
  font-size: clamp(1.75rem, 4vw, 2.5rem);
}

.show-catalog__summary {
  margin: 0;
  color: #66728a;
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
  border: 1px dashed #c9d2e3;
  border-radius: 20px;
  background: #fff;
  text-align: center;
}

.show-catalog__empty-title {
  margin: 0;
  color: #202942;
  font-size: 1.2rem;
  font-weight: 700;
}

.show-catalog__empty-text {
  margin: 0;
  color: #66728a;
}

.show-catalog__pagination {
  margin-top: 8px;
}

@media (max-width: 480px) {
  .show-catalog__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
</style>
