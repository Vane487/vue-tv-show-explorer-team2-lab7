<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { showRepository, type Show } from '../../../entities/show'
import {
  WATCHLIST_STATUS_LABELS,
  useWatchlistStore,
} from '../../../entities/watchlist'
import { RateShowForm, WatchlistEntryForm } from '../../../features/ratings'
import { AppButton } from '../../../shared/ui/AppButton'

const watchlistStore = useWatchlistStore()
const showPreviews = ref<Record<number, Show>>({})
const loadingIds = ref<number[]>([])

async function fetchShowPreview(showId: number): Promise<void> {
  if (showPreviews.value[showId] || loadingIds.value.includes(showId)) {
    return
  }

  loadingIds.value = [...loadingIds.value, showId]
  try {
    const show = await showRepository.getShowById(showId)
    showPreviews.value = {
      ...showPreviews.value,
      [showId]: show,
    }
  } catch {
    // Fallback to show ID when TVmaze is unavailable
  } finally {
    loadingIds.value = loadingIds.value.filter((id) => id !== showId)
  }
}

watch(
    () => watchlistStore.ratedItems.map((item) => item.showId),
    (ids) => {
      ids.forEach((id) => {
        void fetchShowPreview(id)
      })
    },
    { immediate: true },
)

async function handleRemoveRating(showId: number): Promise<void> {
  await watchlistStore.removeRating(showId)
}
</script>

<template>
  <section class="ratings-page">
    <header class="ratings-page__header">
      <div>
        <p class="ratings-page__eyebrow">
          Персональні оцінки
        </p>
        <h1 class="ratings-page__title">
          Мої рейтинги
        </h1>
        <p class="ratings-page__subtitle">
          Оцінюйте серіали за шкалою від 1 до 10, залишайте нотатки та ведіть власну колекцію.
        </p>
      </div>

      <div class="ratings-page__stats">
        <div class="ratings-page__stat">
          <span class="ratings-page__stat-value">
            {{ watchlistStore.ratedItems.length }}
          </span>
          <span class="ratings-page__stat-label">
            оцінено
          </span>
        </div>

        <div class="ratings-page__stat ratings-page__stat--gold">
          <span class="ratings-page__stat-value ratings-page__stat-value--gold">
            {{ watchlistStore.averageUserRating ?? '—' }}
          </span>
          <span class="ratings-page__stat-label">
            середня оцінка
          </span>
        </div>
      </div>
    </header>

    <div class="ratings-page__forms">
      <RateShowForm />
      <WatchlistEntryForm />
    </div>

    <section class="ratings-list">
      <h2 class="ratings-list__title">
        Збережені оцінки
      </h2>

      <div
        v-if="watchlistStore.ratedItems.length === 0"
        class="ratings-empty"
      >
        <p class="ratings-empty__emoji">
          🎬
        </p>
        <p class="ratings-empty__title">
          Поки що немає оцінених серіалів
        </p>
        <p class="ratings-empty__text">
          Оберіть серіал у формі зліва, натисніть на оцінку 1–10 і збережіть свій перший відгук.
        </p>
      </div>

      <div
        v-else
        class="ratings-grid"
      >
        <article
          v-for="item in watchlistStore.ratedItems"
          :key="item.showId"
          class="rating-card"
          :class="{ 'rating-card--pending': watchlistStore.isPending(item.showId) }"
        >
          <div class="rating-card__media">
            <img
              v-if="showPreviews[item.showId]?.imageUrl"
              :src="showPreviews[item.showId]?.imageUrl ?? undefined"
              :alt="showPreviews[item.showId]?.name ?? `Серіал #${item.showId}`"
              class="rating-card__poster"
              loading="lazy"
            >
            <div
              v-else
              class="rating-card__placeholder"
            >
              #{{ item.showId }}
            </div>
          </div>

          <div class="rating-card__content">
            <div class="rating-card__top">
              <RouterLink
                class="rating-card__title"
                :to="`/shows/${item.showId}`"
              >
                {{
                  loadingIds.includes(item.showId)
                    ? `Завантаження #${item.showId}...`
                    : showPreviews[item.showId]?.name ?? `Серіал #${item.showId}`
                }}
              </RouterLink>
              <span class="rating-card__score">
                ★ {{ item.userRating }}/10
              </span>
            </div>

            <p class="rating-card__status">
              {{
                showPreviews[item.showId]?.genres?.length
                  ? `${showPreviews[item.showId]?.genres.slice(0, 2).join(' · ')} · `
                  : ''
              }}{{ WATCHLIST_STATUS_LABELS[item.status] }}
            </p>

            <p
              v-if="item.note"
              class="rating-card__note"
            >
              «{{ item.note }}»
            </p>

            <div class="rating-card__actions">
              <AppButton
                label="Видалити оцінку"
                severity="danger"
                :loading="watchlistStore.isPending(item.showId)"
                :disabled="watchlistStore.isPending(item.showId)"
                @click="handleRemoveRating(item.showId)"
              />
            </div>
          </div>
        </article>
      </div>
    </section>
  </section>
</template>

<style scoped lang="scss">
.ratings-page {
  width: min(100%, 1120px);
  display: grid;
  gap: 24px;
}

.ratings-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: clamp(22px, 4vw, 34px);
  border: 1px solid rgb(124 92 255 / 32%);
  border-radius: 22px;
  background:
      radial-gradient(circle at top left, rgb(124 92 255 / 26%), transparent 52%),
      radial-gradient(circle at bottom right, rgb(245 158 11 / 14%), transparent 46%),
      var(--bg-surface);
  box-shadow: 0 16px 38px rgb(0 0 0 / 22%);
}

.ratings-page__eyebrow {
  margin: 0 0 6px;
  color: #a78bfa;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.ratings-page__title {
  margin: 0;
  font-size: clamp(1.7rem, 4vw, 2.5rem);
}

.ratings-page__subtitle {
  max-width: 520px;
  margin: 8px 0 0;
  color: var(--text-secondary);
  line-height: 1.5;
}

.ratings-page__stats {
  display: flex;
  gap: 12px;
}

.ratings-page__stat {
  display: grid;
  place-items: center;
  min-width: 118px;
  padding: 14px 18px;
  border: 1px solid rgb(124 92 255 / 28%);
  border-radius: 16px;
  background: rgb(124 92 255 / 14%);
  text-align: center;
}

.ratings-page__stat--gold {
  border-color: rgb(245 158 11 / 30%);
  background: rgb(245 158 11 / 12%);
}

.ratings-page__stat-value {
  color: #c4b5fd;
  font-size: 1.85rem;
  font-weight: 800;
  line-height: 1.1;
}

.ratings-page__stat-value--gold {
  color: #fbbf24;
}

.ratings-page__stat-label {
  color: var(--text-secondary);
  font-size: 0.82rem;
}

.ratings-page__forms {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.ratings-list {
  display: grid;
  gap: 14px;
}

.ratings-list__title {
  margin: 0;
  font-size: 1.35rem;
}

.ratings-empty {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 40px 24px;
  border: 1px dashed rgb(124 92 255 / 32%);
  border-radius: 20px;
  background:
      radial-gradient(circle at center, rgb(124 92 255 / 10%), transparent 65%),
      var(--bg-surface);
  text-align: center;
}

.ratings-empty__emoji {
  margin: 0;
  font-size: 2rem;
}

.ratings-empty__title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
}

.ratings-empty__text {
  max-width: 460px;
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.5;
}

.ratings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.rating-card {
  display: grid;
  grid-template-columns: 92px 1fr;
  gap: 14px;
  padding: 14px;
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  background: var(--bg-surface);
  transition: transform 0.16s ease, border-color 0.16s ease, opacity 0.2s ease;
}

.rating-card:hover {
  border-color: rgb(124 92 255 / 45%);
  transform: translateY(-2px);
}

.rating-card--pending {
  opacity: 0.7;
}

.rating-card__media {
  width: 92px;
  height: 128px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--bg-page);
}

.rating-card__poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.rating-card__placeholder {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  color: var(--text-secondary);
  font-weight: 700;
}

.rating-card__content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.rating-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.rating-card__title {
  color: var(--text-primary);
  font-size: 1.05rem;
  font-weight: 750;
  text-decoration: none;
  word-break: break-word;
}

.rating-card__title:hover {
  color: #a78bfa;
  text-decoration: underline;
}

.rating-card__score {
  flex-shrink: 0;
  padding: 3px 10px;
  border-radius: 8px;
  color: #fbbf24;
  background: rgb(245 158 11 / 16%);
  font-size: 0.85rem;
  font-weight: 700;
}

.rating-card__status {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.88rem;
}

.rating-card__note {
  margin: 0;
  padding: 8px 12px;
  border-left: 3px solid #7c5cff;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-size: 0.86rem;
  font-style: italic;
}

.rating-card__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: auto;
}

@media (max-width: 860px) {
  .ratings-page__forms,
  .ratings-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .ratings-page__header {
    flex-direction: column;
    align-items: flex-start;
  }

  .ratings-page__stats {
    width: 100%;
  }

  .ratings-page__stat {
    flex: 1;
  }
}
</style>