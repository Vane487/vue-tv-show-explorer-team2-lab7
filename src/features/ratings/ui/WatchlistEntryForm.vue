<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useField, useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { showRepository, type Show } from '../../../entities/show'
import {
  WATCHLIST_STATUS_LABELS,
  useWatchlistStore,
  type WatchlistStatus,
} from '../../../entities/watchlist'
import { AppButton } from '../../../shared/ui/AppButton'
import {
  watchlistEntryFormSchema,
  type WatchlistEntryFormValues,
} from '../model/schemas'

const QUICK_SHOWS = [
  { id: 82, label: 'Game of Thrones' },
  { id: 169, label: 'Breaking Bad' },
  { id: 2993, label: 'Stranger Things' },
  { id: 431, label: 'Friends' },
]

const STATUS_OPTIONS: WatchlistStatus[] = ['planned', 'watching', 'completed']

const watchlistStore = useWatchlistStore()
const successMessage = ref('')
const searchQuery = ref('')
const searchResults = ref<Show[]>([])
const isSearching = ref(false)
const selectedShowName = ref('')
let searchTimer: ReturnType<typeof globalThis.setTimeout> | null = null

const { handleSubmit, errors, resetForm, isSubmitting } = useForm<WatchlistEntryFormValues>({
  validationSchema: toTypedSchema(watchlistEntryFormSchema),
  initialValues: {
    showId: undefined,
    status: 'planned',
    note: '',
  },
})

const { value: showId } = useField<number | undefined>('showId')
const { value: status } = useField<WatchlistStatus>('status')
const { value: note } = useField<string>('note')

function clearSelection(): void {
  showId.value = undefined
  selectedShowName.value = ''
}

function handleSearchInput(): void {
  if (showId.value !== undefined && searchQuery.value.trim() !== selectedShowName.value) {
    clearSelection()
  }
  if (searchTimer) globalThis.clearTimeout(searchTimer)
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

function selectShow(id: number, name: string): void {
  showId.value = id
  selectedShowName.value = name
  if (searchTimer) globalThis.clearTimeout(searchTimer)
  searchQuery.value = name
  searchResults.value = []
  successMessage.value = ''

  const existing = watchlistStore.getItemById(id)
  status.value = existing?.status ?? 'planned'
  note.value = existing?.note ?? ''
}

function selectStatus(nextStatus: WatchlistStatus): void {
  status.value = nextStatus
  successMessage.value = ''
}

onBeforeUnmount(() => {
  if (searchTimer) globalThis.clearTimeout(searchTimer)
})

const onSubmit = handleSubmit(async (values) => {
  successMessage.value = ''
  await watchlistStore.addOrUpdateWatchlist({
    showId: values.showId,
    status: values.status,
    note: values.note,
  })
  const label = selectedShowName.value || `Серіал #${values.showId}`
  successMessage.value = `«${label}» збережено (${WATCHLIST_STATUS_LABELS[values.status]}).`
  resetForm({
    values: {
      showId: values.showId,
      status: values.status,
      note: values.note,
    },
  })
})
</script>

<template>
  <form
    class="entry-form"
    novalidate
    @submit="onSubmit"
  >
    <div class="entry-form__head">
      <h2 class="entry-form__title">
        Додати або оновити у Watchlist
      </h2>
      <p class="entry-form__desc">
        Знайдіть серіал за назвою, оберіть статус перегляду та додайте нотатку.
      </p>
    </div>

    <div class="entry-form__search">
      <input
        v-model="searchQuery"
        class="entry-form__input"
        type="search"
        placeholder="Пошук за назвою (наприклад, Sherlock, Dark)..."
        @input="handleSearchInput"
      >
      <p
        v-if="isSearching"
        class="entry-form__hint"
      >
        Шукаємо в TVmaze...
      </p>
      <ul
        v-else-if="searchResults.length > 0"
        class="entry-form__results"
      >
        <li
          v-for="show in searchResults"
          :key="show.id"
        >
          <button
            type="button"
            class="entry-form__result-btn"
            @click="selectShow(show.id, show.name)"
          >
            <img
              v-if="show.imageUrl"
              :src="show.imageUrl"
              :alt="show.name"
              class="entry-form__result-img"
            >
            <span
              v-else
              class="entry-form__result-placeholder"
            >
              TV
            </span>
            <span class="entry-form__result-text">
              <strong>{{ show.name }}</strong>
              <small>{{ show.year ?? '—' }} · #{{ show.id }}</small>
            </span>
          </button>
        </li>
      </ul>
    </div>

    <div class="entry-form__chips">
      <button
        v-for="show in QUICK_SHOWS"
        :key="show.id"
        type="button"
        class="entry-form__chip"
        :class="{ 'entry-form__chip--active': Number(showId) === show.id }"
        @click="selectShow(show.id, show.label)"
      >
        {{ show.label }}
      </button>
    </div>

    <div
      v-if="showId !== undefined"
      class="entry-form__selected"
    >
      <span>Вибрано:</span>
      <strong>{{ selectedShowName || `Серіал #${showId}` }}</strong>
      <small>#{{ showId }}</small>
    </div>
    <p
      v-else
      class="entry-form__hint"
    >
      Оберіть серіал зі списку пошуку або серед популярних.
    </p>

    <span
      v-if="errors.showId"
      class="entry-form__error"
    >
      {{ errors.showId }}
    </span>

    <div class="entry-form__field">
      <span class="entry-form__label">
        Статус перегляду
      </span>
      <div
        class="entry-form__statuses"
        role="group"
        aria-label="Статус перегляду"
      >
        <button
          v-for="option in STATUS_OPTIONS"
          :key="option"
          type="button"
          class="entry-form__status-btn"
          :class="{ 'entry-form__status-btn--active': status === option }"
          @click="selectStatus(option)"
        >
          {{ WATCHLIST_STATUS_LABELS[option] }}
        </button>
      </div>
      <span
        v-if="errors.status"
        class="entry-form__error"
      >
        {{ errors.status }}
      </span>
    </div>

    <label class="entry-form__field">
      <span class="entry-form__label">
        Нотатка (необов’язково)
      </span>
      <textarea
        v-model="note"
        class="entry-form__textarea"
        rows="3"
        maxlength="300"
        placeholder="Наприклад: подивитися на вихідних"
      />
      <span
        v-if="errors.note"
        class="entry-form__error"
      >
        {{ errors.note }}
      </span>
    </label>

    <div class="entry-form__actions">
      <AppButton
        type="submit"
        label="Зберегти у список"
        :loading="isSubmitting || (showId !== undefined && watchlistStore.isPending(showId))"
        :disabled="isSubmitting || showId === undefined || watchlistStore.isPending(showId)"
      />
      <span
        v-if="successMessage"
        class="entry-form__success"
      >
        {{ successMessage }}
      </span>
    </div>
  </form>
</template>

<style scoped lang="scss">
.entry-form {
  display: grid;
  gap: 14px;
  padding: 22px;
  border: 1px solid rgb(56 189 248 / 26%);
  border-radius: 20px;
  background:
      radial-gradient(circle at top right, rgb(56 189 248 / 12%), transparent 55%),
      var(--bg-surface);
  box-shadow: 0 12px 30px rgb(0 0 0 / 16%);
}

.entry-form__head {
  display: grid;
  gap: 4px;
}

.entry-form__title {
  margin: 0;
  font-size: 1.25rem;
}

.entry-form__desc {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.entry-form__search {
  position: relative;
  display: grid;
  gap: 6px;
}

.entry-form__hint {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.82rem;
}

.entry-form__results {
  position: absolute;
  top: 48px;
  left: 0;
  right: 0;
  z-index: 20;
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 6px;
  list-style: none;
  border: 1px solid rgb(56 189 248 / 40%);
  border-radius: 14px;
  background: var(--bg-surface);
  box-shadow: 0 16px 36px rgb(0 0 0 / 36%);
}

.entry-form__result-btn {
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

.entry-form__result-btn:hover {
  background: rgb(56 189 248 / 16%);
}

.entry-form__result-img,
.entry-form__result-placeholder {
  width: 34px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.entry-form__result-placeholder {
  display: grid;
  place-items: center;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-size: 0.72rem;
  font-weight: 700;
}

.entry-form__result-text {
  display: grid;
  gap: 2px;
}

.entry-form__result-text small {
  color: var(--text-secondary);
  font-size: 0.78rem;
}

.entry-form__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.entry-form__chip {
  padding: 6px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.entry-form__chip:hover {
  border-color: #38bdf8;
  color: var(--text-primary);
}

.entry-form__chip--active {
  border-color: #38bdf8;
  color: #fff;
  background: rgb(56 189 248 / 24%);
}

.entry-form__selected {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid rgb(56 189 248 / 24%);
  border-radius: 10px;
  color: var(--text-secondary);
  background: rgb(56 189 248 / 8%);
  font-size: 0.88rem;
}

.entry-form__selected strong {
  color: var(--text-primary);
}

.entry-form__selected small {
  margin-left: auto;
  color: #7dd3fc;
  font-weight: 600;
}

.entry-form__field {
  display: grid;
  gap: 8px;
}

.entry-form__label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
}

.entry-form__statuses {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.entry-form__status-btn {
  min-height: 38px;
  padding: 6px 8px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s ease;
}

.entry-form__status-btn:hover {
  border-color: #38bdf8;
  color: var(--text-primary);
}

.entry-form__status-btn--active {
  border-color: #38bdf8;
  color: #082f49;
  background: linear-gradient(135deg, #7dd3fc, #38bdf8);
}

.entry-form__input,
.entry-form__textarea {
  width: 100%;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-primary);
  background: var(--bg-page);
  font: inherit;
}

.entry-form__textarea {
  resize: vertical;
}

.entry-form__error {
  color: #f87171;
  font-size: 0.82rem;
}

.entry-form__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: auto;
}

.entry-form__success {
  color: #4ade80;
  font-size: 0.9rem;
  font-weight: 600;
}

@media (max-width: 560px) {
  .entry-form__statuses {
    grid-template-columns: 1fr;
  }
}
</style>