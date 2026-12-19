<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useField, useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { showRepository, type Show } from '../../../entities/show'
import { useWatchlistStore } from '../../../entities/watchlist'
import { AppButton } from '../../../shared/ui/AppButton'
import { ratingFormSchema, type RatingFormValues } from '../model/schemas'

const QUICK_SHOWS = [
  { id: 169, label: 'Breaking Bad' },
  { id: 82, label: 'Game of Thrones' },
  { id: 2993, label: 'Stranger Things' },
  { id: 431, label: 'Friends' },
]

const RATING_SCALE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const watchlistStore = useWatchlistStore()
const successMessage = ref('')
const noticeMessage = ref('')
const searchQuery = ref('')
const searchResults = ref<Show[]>([])
const isSearching = ref(false)
const selectedShowName = ref('')
let searchTimer: ReturnType<typeof globalThis.setTimeout> | null = null

const { handleSubmit, errors, resetForm, isSubmitting } = useForm<RatingFormValues>({
  validationSchema: toTypedSchema(ratingFormSchema),
  initialValues: {
    showId: undefined,
    userRating: 8,
    note: '',
  },
})

const { value: showId } = useField<number | undefined>('showId')
const { value: userRating } = useField<number>('userRating')
const { value: note } = useField<string>('note')

const ratingMood = computed(() => {
  const score = Number(userRating.value)
  if (!score) return 'Оберіть оцінку'
  if (score >= 9) return 'Шедевр 🔥'
  if (score >= 7) return 'Варто глянути ✨'
  if (score >= 5) return 'Непогано на вечір 👍'
  if (score >= 3) return 'Слабенько 😕'
  return 'Краще пропустити 💤'
})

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
  noticeMessage.value = ''

  const existing = watchlistStore.getItemById(id)
  if (existing?.userRating) {
    userRating.value = existing.userRating
  }
  note.value = existing?.note ?? ''
}

function selectRating(score: number): void {
  userRating.value = score
  successMessage.value = ''
  noticeMessage.value = ''
}

onBeforeUnmount(() => {
  if (searchTimer) globalThis.clearTimeout(searchTimer)
})

const onSubmit = handleSubmit(async (values) => {
  successMessage.value = ''
  noticeMessage.value = ''

  const label = selectedShowName.value || `серіалу #${values.showId}`
  const existing = watchlistStore.items.find((item) => item.showId === values.showId)
  const trimmedNote = (values.note ?? '').trim()
  const hasExistingRating = existing?.userRating !== null && existing?.userRating !== undefined

  if (
      hasExistingRating &&
      existing.userRating === values.userRating &&
      (existing.note ?? '').trim() === trimmedNote
  ) {
    noticeMessage.value = `Ви вже ставили оцінку ${existing.userRating}/10 для «${label}».`
    return
  }

  await watchlistStore.rateShow({
    showId: values.showId,
    userRating: values.userRating,
    note: values.note,
  })
  successMessage.value = hasExistingRating
      ? `Оцінку для «${label}» оновлено на ${values.userRating}/10.`
      : `Оцінку ${values.userRating}/10 для «${label}» збережено.`
  resetForm({
    values: {
      showId: values.showId,
      userRating: values.userRating,
      note: values.note,
    },
  })
})
</script>

<template>
  <form
    class="rating-form"
    novalidate
    @submit="onSubmit"
  >
    <div class="rating-form__head">
      <h2 class="rating-form__title">
        Оцінити серіал
      </h2>
      <p class="rating-form__desc">
        Знайдіть серіал за назвою, натисніть на оцінку та додайте свій відгук.
      </p>
    </div>

    <div class="rating-form__search">
      <input
        v-model="searchQuery"
        class="rating-form__input"
        type="search"
        placeholder="Пошук за назвою (наприклад, Arcane, Office)..."
        @input="handleSearchInput"
      >
      <p
        v-if="isSearching"
        class="rating-form__hint"
      >
        Шукаємо в TVmaze...
      </p>
      <ul
        v-else-if="searchResults.length > 0"
        class="rating-form__results"
      >
        <li
          v-for="show in searchResults"
          :key="show.id"
        >
          <button
            type="button"
            class="rating-form__result-btn"
            @click="selectShow(show.id, show.name)"
          >
            <img
              v-if="show.imageUrl"
              :src="show.imageUrl"
              :alt="show.name"
              class="rating-form__result-img"
            >
            <span
              v-else
              class="rating-form__result-placeholder"
            >
              TV
            </span>
            <span class="rating-form__result-text">
              <strong>{{ show.name }}</strong>
              <small>{{ show.year ?? '—' }} · #{{ show.id }}</small>
            </span>
          </button>
        </li>
      </ul>
    </div>

    <div class="rating-form__chips">
      <button
        v-for="show in QUICK_SHOWS"
        :key="show.id"
        type="button"
        class="rating-form__chip"
        :class="{ 'rating-form__chip--active': Number(showId) === show.id }"
        @click="selectShow(show.id, show.label)"
      >
        {{ show.label }}
      </button>
    </div>

    <div
      v-if="showId !== undefined"
      class="rating-form__selected"
    >
      <span>Вибрано:</span>
      <strong>{{ selectedShowName || `Серіал #${showId}` }}</strong>
      <small>#{{ showId }}</small>
    </div>
    <p
      v-else
      class="rating-form__hint"
    >
      Оберіть серіал зі списку пошуку або серед популярних.
    </p>

    <span
      v-if="errors.showId"
      class="rating-form__error"
    >
      {{ errors.showId }}
    </span>

    <div class="rating-form__field">
      <div class="rating-form__label-row">
        <span class="rating-form__label">
          Оцінка (1–10)
        </span>
        <span class="rating-form__mood">
          {{ ratingMood }}
        </span>
      </div>

      <div
        class="rating-form__scale"
        role="group"
        aria-label="Шкала оцінювання від 1 до 10"
      >
        <button
          v-for="score in RATING_SCALE"
          :key="score"
          type="button"
          class="rating-form__score-btn"
          :class="{ 'rating-form__score-btn--active': Number(userRating) >= score }"
          @click="selectRating(score)"
        >
          {{ score }}
        </button>
      </div>

      <span
        v-if="errors.userRating"
        class="rating-form__error"
      >
        {{ errors.userRating }}
      </span>
    </div>

    <label class="rating-form__field">
      <span class="rating-form__label">
        Короткий відгук або нотатка (необов’язково)
      </span>
      <textarea
        v-model="note"
        class="rating-form__textarea"
        rows="3"
        maxlength="300"
        placeholder="Що сподобалося або не сподобалося?"
      />
      <span
        v-if="errors.note"
        class="rating-form__error"
      >
        {{ errors.note }}
      </span>
    </label>

    <div class="rating-form__actions">
      <AppButton
        type="submit"
        label="Зберегти оцінку"
        :loading="isSubmitting || (showId !== undefined && watchlistStore.isPending(showId))"
        :disabled="isSubmitting || showId === undefined || watchlistStore.isPending(showId)"
      />
      <span
        v-if="noticeMessage"
        class="rating-form__notice"
      >
        {{ noticeMessage }}
      </span>
      <span
        v-else-if="successMessage"
        class="rating-form__success"
      >
        {{ successMessage }}
      </span>
    </div>
  </form>
</template>

<style scoped lang="scss">
.rating-form {
  display: grid;
  gap: 14px;
  padding: 22px;
  border: 1px solid rgb(124 92 255 / 28%);
  border-radius: 20px;
  background:
      radial-gradient(circle at top right, rgb(124 92 255 / 16%), transparent 55%),
      var(--bg-surface);
  box-shadow: 0 12px 30px rgb(0 0 0 / 16%);
}

.rating-form__head {
  display: grid;
  gap: 4px;
}

.rating-form__title {
  margin: 0;
  font-size: 1.25rem;
}

.rating-form__desc {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.rating-form__search {
  position: relative;
  display: grid;
  gap: 6px;
}

.rating-form__hint {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.82rem;
}

.rating-form__results {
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
  border: 1px solid rgb(124 92 255 / 40%);
  border-radius: 14px;
  background: var(--bg-surface);
  box-shadow: 0 16px 36px rgb(0 0 0 / 36%);
}

.rating-form__result-btn {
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

.rating-form__result-btn:hover {
  background: rgb(124 92 255 / 18%);
}

.rating-form__result-img,
.rating-form__result-placeholder {
  width: 34px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.rating-form__result-placeholder {
  display: grid;
  place-items: center;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-size: 0.72rem;
  font-weight: 700;
}

.rating-form__result-text {
  display: grid;
  gap: 2px;
}

.rating-form__result-text small {
  color: var(--text-secondary);
  font-size: 0.78rem;
}

.rating-form__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.rating-form__chip {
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

.rating-form__chip:hover {
  border-color: #7c5cff;
  color: var(--text-primary);
}

.rating-form__chip--active {
  border-color: #7c5cff;
  color: #fff;
  background: rgb(124 92 255 / 28%);
}

.rating-form__selected {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid rgb(124 92 255 / 24%);
  border-radius: 10px;
  color: var(--text-secondary);
  background: rgb(124 92 255 / 8%);
  font-size: 0.88rem;
}

.rating-form__selected strong {
  color: var(--text-primary);
}

.rating-form__selected small {
  margin-left: auto;
  color: #a78bfa;
  font-weight: 600;
}

.rating-form__field {
  display: grid;
  gap: 8px;
}

.rating-form__label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.rating-form__label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
}

.rating-form__mood {
  padding: 2px 10px;
  border-radius: 999px;
  color: #fbbf24;
  background: rgb(245 158 11 / 14%);
  font-size: 0.8rem;
  font-weight: 700;
}

.rating-form__scale {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 6px;
}

.rating-form__score-btn {
  min-height: 38px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.14s ease, background 0.14s ease, border-color 0.14s ease;
}

.rating-form__score-btn:hover {
  border-color: #f59e0b;
  transform: translateY(-1px);
}

.rating-form__score-btn--active {
  border-color: #f59e0b;
  color: #1f1300;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
}

.rating-form__input,
.rating-form__textarea {
  width: 100%;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-primary);
  background: var(--bg-page);
  font: inherit;
}

.rating-form__textarea {
  resize: vertical;
}

.rating-form__error {
  color: #f87171;
  font-size: 0.82rem;
}

.rating-form__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: auto;
}

.rating-form__notice {
  color: #fbbf24;
  font-size: 0.9rem;
  font-weight: 600;
}

.rating-form__success {
  color: #4ade80;
  font-size: 0.9rem;
  font-weight: 600;
}

@media (max-width: 560px) {
  .rating-form__scale {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>