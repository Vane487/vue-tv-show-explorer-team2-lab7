<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { showRepository, type Show } from '../../../entities/show'
import {
  WATCHLIST_STATUS_LABELS,
  useWatchlistStore,
  type WatchlistStatus,
} from '../../../entities/watchlist'
import { AppButton } from '../../../shared/ui/AppButton'

type FilterTab = 'all' | WatchlistStatus

const QUICK_SAMPLE_SHOWS = [
  { id: 169, title: 'Breaking Bad' },
  { id: 82, title: 'Game of Thrones' },
  { id: 2993, title: 'Stranger Things' },
]

const watchlistStore = useWatchlistStore()

const activeTab = ref<FilterTab>('all')
const showDetailsMap = ref<Record<number, Show>>({})
const loadingShowIds = ref<number[]>([])
const failedShowIds = ref<number[]>([])

const searchQuery = ref('')
const searchResults = ref<Show[]>([])
const isSearching = ref(false)
const selectedShow = ref<{ id: number; name: string } | null>(null)
const newShowStatus = ref<WatchlistStatus>('planned')
const formError = ref('')
const formNotice = ref('')
let searchTimer: ReturnType<typeof globalThis.setTimeout> | null = null

const statusOptions: WatchlistStatus[] = ['planned', 'watching', 'completed']

const tabs = computed<{ key: FilterTab; label: string; count: number }[]>(() => [
  { key: 'all', label: 'Усі', count: watchlistStore.totalCount },
  {
    key: 'planned',
    label: WATCHLIST_STATUS_LABELS.planned,
    count: watchlistStore.plannedItems.length,
  },
  {
    key: 'watching',
    label: WATCHLIST_STATUS_LABELS.watching,
    count: watchlistStore.watchingItems.length,
  },
  {
    key: 'completed',
    label: WATCHLIST_STATUS_LABELS.completed,
    count: watchlistStore.completedItems.length,
  },
])

const filteredItems = computed(() => {
  if (activeTab.value === 'all') {
    return watchlistStore.items
  }
  return watchlistStore.items.filter((item) => item.status === activeTab.value)
})

async function fetchShowDetails(showId: number): Promise<void> {
  if (
      showDetailsMap.value[showId] ||
      loadingShowIds.value.includes(showId) ||
      failedShowIds.value.includes(showId)
  ) {
    return
  }

  loadingShowIds.value = [...loadingShowIds.value, showId]
  try {
    const show = await showRepository.getShowById(showId)
    showDetailsMap.value = {
      ...showDetailsMap.value,
      [showId]: show,
    }
  } catch {
    failedShowIds.value = [...failedShowIds.value, showId]
  } finally {
    loadingShowIds.value = loadingShowIds.value.filter((id) => id !== showId)
  }
}

watch(
    () => watchlistStore.items.map((item) => item.showId),
    (ids) => {
      ids.forEach((id) => {
        void fetchShowDetails(id)
      })
    },
    { immediate: true },
)

function handleSearchInput(): void {
  formError.value = ''
  formNotice.value = ''
  selectedShow.value = null
  if (searchTimer) {
    globalThis.clearTimeout(searchTimer)
  }

  const query = searchQuery.value.trim()
  if (query.length < 2) {
    searchResults.value = []
    return
  }

  searchTimer = globalThis.setTimeout(async () => {
    isSearching.value = true
    try {
      const results = await showRepository.searchShows(query)
      searchResults.value = results.slice(0, 5)
    } catch {
      searchResults.value = []
    } finally {
      isSearching.value = false
    }
  }, 300)
}

function selectSearchResult(show: Show): void {
  selectedShow.value = { id: show.id, name: show.name }
  showDetailsMap.value = {
    ...showDetailsMap.value,
    [show.id]: show,
  }
  searchQuery.value = show.name
  searchResults.value = []
  formError.value = ''
  formNotice.value = ''
}

async function handleQuickAdd(): Promise<void> {
  formError.value = ''
  formNotice.value = ''

  if (!selectedShow.value) {
    formError.value = 'Оберіть серіал зі списку пошуку.'
    return
  }

  const existing = watchlistStore.items.find(
      (item) => item.showId === selectedShow.value?.id,
  )

  if (existing && existing.status === newShowStatus.value) {
    formNotice.value = `«${selectedShow.value.name}» уже додано зі статусом «${WATCHLIST_STATUS_LABELS[existing.status]}».`
    return
  }

  await watchlistStore.addOrUpdateWatchlist({
    showId: selectedShow.value.id,
    status: newShowStatus.value,
  })
  formNotice.value = existing
      ? `Статус «${selectedShow.value.name}» оновлено на «${WATCHLIST_STATUS_LABELS[newShowStatus.value]}».`
      : `«${selectedShow.value.name}» додано у список.`
  searchQuery.value = ''
  selectedShow.value = null
  searchResults.value = []
}

async function handleSampleAdd(showId: number): Promise<void> {
  formError.value = ''
  formNotice.value = ''

  const title = QUICK_SAMPLE_SHOWS.find((show) => show.id === showId)?.title ?? `Серіал #${showId}`
  const existing = watchlistStore.items.find((item) => item.showId === showId)

  if (existing && existing.status === newShowStatus.value) {
    formNotice.value = `«${title}» уже додано зі статусом «${WATCHLIST_STATUS_LABELS[existing.status]}».`
    return
  }

  await watchlistStore.addOrUpdateWatchlist({
    showId,
    status: newShowStatus.value,
  })
  formNotice.value = existing
      ? `Статус «${title}» оновлено на «${WATCHLIST_STATUS_LABELS[newShowStatus.value]}».`
      : `«${title}» додано у список.`
}

async function handleStatusChange(showId: number, payload: unknown): Promise<void> {
  const target = (payload as { target?: { value?: string } } | null)?.target
  const nextStatus = target?.value as WatchlistStatus | undefined
  if (!nextStatus) {
    return
  }
  await watchlistStore.updateStatus(showId, nextStatus)
}

async function handleRemove(showId: number): Promise<void> {
  await watchlistStore.removeFromWatchlist(showId)
}

onBeforeUnmount(() => {
  if (searchTimer) {
    globalThis.clearTimeout(searchTimer)
  }
})
</script>

<template>
  <section class="watchlist-page">
    <header class="watchlist-page__header">
      <div>
        <p class="watchlist-page__eyebrow">
          Персональна колекція
        </p>
        <h1 class="watchlist-page__title">
          Мій Watchlist
        </h1>
        <p class="watchlist-page__subtitle">
          Знаходьте серіали за назвою та відстежуйте статус перегляду.
        </p>
      </div>

      <div class="watchlist-page__stats">
        <span class="watchlist-page__stat-value">
          {{ watchlistStore.totalCount }}
        </span>
        <span class="watchlist-page__stat-label">
          у списку
        </span>
      </div>
    </header>

    <form
      class="watchlist-add"
      @submit.prevent="handleQuickAdd"
    >
      <div class="watchlist-add__fields">
        <div class="watchlist-add__field watchlist-add__search">
          <label
            class="watchlist-add__label"
            for="watchlist-search-input"
          >
            Пошук серіалу за назвою
          </label>
          <input
            id="watchlist-search-input"
            v-model="searchQuery"
            class="watchlist-add__input"
            type="search"
            autocomplete="off"
            placeholder="Наприклад, Breaking Bad, Arcane..."
            @input="handleSearchInput"
          >

          <p
            v-if="isSearching"
            class="watchlist-add__hint"
          >
            Шукаємо...
          </p>

          <ul
            v-else-if="searchResults.length > 0"
            class="watchlist-add__results"
          >
            <li
              v-for="show in searchResults"
              :key="show.id"
            >
              <button
                type="button"
                class="watchlist-add__result-btn"
                @click="selectSearchResult(show)"
              >
                <img
                  v-if="show.imageUrl"
                  :src="show.imageUrl"
                  :alt="show.name"
                  class="watchlist-add__result-img"
                >
                <span
                  v-else
                  class="watchlist-add__result-placeholder"
                >
                  TV
                </span>
                <span class="watchlist-add__result-text">
                  <strong>{{ show.name }}</strong>
                  <small>{{ show.year ?? '—' }} · {{ show.genres.slice(0, 2).join(', ') || 'Серіал' }}</small>
                </span>
              </button>
            </li>
          </ul>
        </div>

        <label class="watchlist-add__field">
          <span class="watchlist-add__label">
            Статус
          </span>
          <select
            v-model="newShowStatus"
            class="watchlist-add__select"
          >
            <option
              v-for="status in statusOptions"
              :key="status"
              :value="status"
            >
              {{ WATCHLIST_STATUS_LABELS[status] }}
            </option>
          </select>
        </label>

        <AppButton
          class="watchlist-add__submit"
          type="submit"
          label="Додати у список"
        />
      </div>

      <div class="watchlist-add__samples">
        <span class="watchlist-add__samples-label">
          Швидко додати:
        </span>
        <button
          v-for="sample in QUICK_SAMPLE_SHOWS"
          :key="sample.id"
          type="button"
          class="watchlist-add__chip"
          :disabled="watchlistStore.isPending(sample.id)"
          @click="handleSampleAdd(sample.id)"
        >
          + {{ sample.title }}
        </button>
      </div>

      <p
        v-if="formError"
        class="watchlist-add__error"
      >
        {{ formError }}
      </p>

      <p
        v-if="formNotice"
        class="watchlist-add__notice"
      >
        {{ formNotice }}
      </p>
    </form>

    <nav
      class="watchlist-tabs"
      aria-label="Фільтр за статусом перегляду"
    >
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="watchlist-tabs__btn"
        :class="{ 'watchlist-tabs__btn--active': activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        <span>{{ tab.label }}</span>
        <span class="watchlist-tabs__badge">{{ tab.count }}</span>
      </button>
    </nav>

    <div
      v-if="filteredItems.length === 0"
      class="watchlist-empty"
    >
      <h2 class="watchlist-empty__title">
        У цій категорії поки порожньо
      </h2>
      <p class="watchlist-empty__text">
        Знайдіть серіал за назвою вище або перейдіть на головну сторінку.
      </p>
      <RouterLink
        class="watchlist-empty__link"
        to="/"
      >
        Повернутися на головну
      </RouterLink>
    </div>

    <div
      v-else
      class="watchlist-grid"
    >
      <article
        v-for="item in filteredItems"
        :key="item.showId"
        class="watchlist-card"
        :class="{ 'watchlist-card--pending': watchlistStore.isPending(item.showId) }"
      >
        <div class="watchlist-card__media">
          <img
            v-if="showDetailsMap[item.showId]?.imageUrl"
            :src="showDetailsMap[item.showId]?.imageUrl ?? undefined"
            :alt="showDetailsMap[item.showId]?.name ?? `Серіал #${item.showId}`"
            class="watchlist-card__poster"
            loading="lazy"
          >
          <div
            v-else
            class="watchlist-card__placeholder"
          >
            #{{ item.showId }}
          </div>
        </div>

        <div class="watchlist-card__body">
          <div class="watchlist-card__top">
            <RouterLink
              class="watchlist-card__title"
              :to="`/shows/${item.showId}`"
            >
              {{
                loadingShowIds.includes(item.showId)
                  ? 'Завантаження...'
                  : showDetailsMap[item.showId]?.name ?? `Серіал #${item.showId}`
              }}
            </RouterLink>

            <span
              v-if="showDetailsMap[item.showId]?.rating !== null && showDetailsMap[item.showId]?.rating !== undefined"
              class="watchlist-card__rating"
            >
              ★ {{ showDetailsMap[item.showId]?.rating }}
            </span>
          </div>

          <p class="watchlist-card__meta">
            <template v-if="showDetailsMap[item.showId]?.genres?.length">
              {{ showDetailsMap[item.showId]?.genres.join(' · ') }}
            </template>
            <template v-else-if="failedShowIds.includes(item.showId)">
              Не вдалося завантажити деталі серіалу
            </template>
            <template v-else>
              Завантаження деталей...
            </template>
          </p>

          <p
            v-if="item.note"
            class="watchlist-card__note"
          >
            «{{ item.note }}»
          </p>

          <div class="watchlist-card__controls">
            <label class="watchlist-card__status-wrap">
              <span class="sr-only">
                Статус перегляду
              </span>
              <select
                :value="item.status"
                class="watchlist-card__select"
                :disabled="watchlistStore.isPending(item.showId)"
                @change="handleStatusChange(item.showId, $event)"
              >
                <option
                  v-for="status in statusOptions"
                  :key="status"
                  :value="status"
                >
                  {{ WATCHLIST_STATUS_LABELS[status] }}
                </option>
              </select>
            </label>

            <AppButton
              label="Видалити"
              severity="danger"
              :loading="watchlistStore.isPending(item.showId)"
              :disabled="watchlistStore.isPending(item.showId)"
              @click="handleRemove(item.showId)"
            />
          </div>

          <p
            v-if="watchlistStore.isPending(item.showId)"
            class="watchlist-card__pending-text"
          >
            Оновлення запису...
          </p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.watchlist-page {
  width: min(100%, 1120px);
  display: grid;
  gap: 24px;
}

.watchlist-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: clamp(20px, 4vw, 32px);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  background: var(--bg-surface);
}

.watchlist-page__eyebrow {
  margin: 0 0 6px;
  color: #6750c9;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.watchlist-page__title {
  margin: 0;
  font-size: clamp(1.6rem, 4vw, 2.4rem);
}

.watchlist-page__subtitle {
  margin: 8px 0 0;
  color: var(--text-secondary);
  line-height: 1.5;
}

.watchlist-page__stats {
  display: grid;
  place-items: center;
  min-width: 96px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgb(103 80 201 / 10%);
  text-align: center;
}

.watchlist-page__stat-value {
  color: #6750c9;
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1.1;
}

.watchlist-page__stat-label {
  color: var(--text-secondary);
  font-size: 0.85rem;
}

.watchlist-add {
  display: grid;
  gap: 14px;
  padding: 20px;
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  background: var(--bg-surface);
}

.watchlist-add__fields {
  display: grid;
  grid-template-columns: 1.4fr 0.8fr auto;
  align-items: end;
  gap: 12px;
}

.watchlist-add__field {
  display: grid;
  gap: 6px;
}

.watchlist-add__search {
  position: relative;
}

.watchlist-add__hint {
  position: absolute;
  top: 100%;
  left: 0;
  margin: 4px 0 0;
  color: var(--text-secondary);
  font-size: 0.82rem;
}

.watchlist-add__results {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 20;
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 6px;
  list-style: none;
  border: 1px solid var(--border-subtle);
  border-radius: 14px;
  background: var(--bg-surface);
  box-shadow: 0 16px 36px rgb(0 0 0 / 32%);
}

.watchlist-add__result-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border: 0;
  border-radius: 10px;
  color: var(--text-primary);
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.watchlist-add__result-btn:hover {
  background: rgb(103 80 201 / 16%);
}

.watchlist-add__result-img,
.watchlist-add__result-placeholder {
  width: 34px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.watchlist-add__result-placeholder {
  display: grid;
  place-items: center;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-size: 0.72rem;
  font-weight: 700;
}

.watchlist-add__result-text {
  display: grid;
  gap: 2px;
}

.watchlist-add__result-text small {
  color: var(--text-secondary);
  font-size: 0.78rem;
}

.watchlist-add__label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
}

.watchlist-add__input,
.watchlist-add__select,
.watchlist-card__select {
  width: 100%;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-primary);
  background: var(--bg-page);
}

.watchlist-add__samples {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.watchlist-add__samples-label {
  color: var(--text-secondary);
  font-size: 0.85rem;
}

.watchlist-add__chip {
  padding: 6px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  color: var(--text-primary);
  background: var(--bg-page);
  font-size: 0.85rem;
  cursor: pointer;
}

.watchlist-add__chip:hover:not(:disabled) {
  border-color: #6750c9;
}

.watchlist-add__chip:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.watchlist-add__error {
  margin: 0;
  color: #dc2626;
  font-size: 0.9rem;
}

.watchlist-add__notice {
  margin: 0;
  color: #16a34a;
  font-size: 0.9rem;
  font-weight: 600;
}

.watchlist-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.watchlist-tabs__btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  color: var(--text-primary);
  background: var(--bg-surface);
  font-weight: 600;
  cursor: pointer;
}

.watchlist-tabs__btn--active {
  border-color: #6750c9;
  color: #fff;
  background: #6750c9;
}

.watchlist-tabs__badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgb(255 255 255 / 18%);
  font-size: 0.8rem;
}

.watchlist-empty {
  padding: 40px 24px;
  border: 1px dashed var(--border-subtle);
  border-radius: 20px;
  background: var(--bg-surface);
  text-align: center;
}

.watchlist-empty__title {
  margin: 0 0 8px;
  font-size: 1.25rem;
}

.watchlist-empty__text {
  max-width: 500px;
  margin: 0 auto 20px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.watchlist-empty__link {
  display: inline-flex;
  padding: 10px 18px;
  border-radius: 10px;
  color: #fff;
  background: #6750c9;
  font-weight: 600;
  text-decoration: none;
}

.watchlist-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.watchlist-card {
  display: grid;
  grid-template-columns: 112px 1fr;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  background: var(--bg-surface);
  transition: opacity 0.2s ease;
}

.watchlist-card--pending {
  opacity: 0.7;
}

.watchlist-card__media {
  width: 112px;
  height: 156px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--bg-page);
}

.watchlist-card__poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.watchlist-card__placeholder {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  color: var(--text-secondary);
  font-weight: 700;
}

.watchlist-card__body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.watchlist-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.watchlist-card__title {
  color: var(--text-primary);
  font-size: 1.1rem;
  font-weight: 750;
  text-decoration: none;
  word-break: break-word;
}

.watchlist-card__title:hover {
  color: #6750c9;
  text-decoration: underline;
}

.watchlist-card__rating {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 8px;
  color: #b45309;
  background: rgb(245 158 11 / 15%);
  font-size: 0.85rem;
  font-weight: 700;
}

.watchlist-card__meta {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.watchlist-card__note {
  margin: 0;
  padding: 8px 12px;
  border-left: 3px solid #6750c9;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-size: 0.88rem;
  font-style: italic;
}

.watchlist-card__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: auto;
}

.watchlist-card__status-wrap {
  flex: 1 1 160px;
}

.watchlist-card__pending-text {
  margin: 0;
  color: #6750c9;
  font-size: 0.82rem;
  font-weight: 600;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

@media (max-width: 860px) {
  .watchlist-grid {
    grid-template-columns: 1fr;
  }

  .watchlist-add__fields {
    grid-template-columns: 1fr 1fr;
  }

  .watchlist-add__submit {
    grid-column: 1 / -1;
  }
}

@media (max-width: 480px) {
  .watchlist-page__header {
    flex-direction: column;
    align-items: flex-start;
  }

  .watchlist-page__stats {
    width: 100%;
    display: flex;
    justify-content: space-between;
  }

  .watchlist-add__fields {
    grid-template-columns: 1fr;
  }

  .watchlist-card {
    grid-template-columns: 84px 1fr;
    gap: 12px;
    padding: 12px;
  }

  .watchlist-card__media {
    width: 84px;
    height: 120px;
  }

  .watchlist-card__controls {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>