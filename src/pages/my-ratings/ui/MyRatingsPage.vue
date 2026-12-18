<script setup lang="ts">
import { RouterLink } from 'vue-router'
import {
  WATCHLIST_STATUS_LABELS,
  useWatchlistStore,
} from '../../../entities/watchlist'
import { RateShowForm, WatchlistEntryForm } from '../../../features/ratings'
import { AppButton } from '../../../shared/ui/AppButton'

const watchlistStore = useWatchlistStore()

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
          Оцінюйте серіали, залишайте нотатки та керуйте статусами перегляду через валідовані форми.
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

        <div class="ratings-page__stat">
          <span class="ratings-page__stat-value">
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
        <p class="ratings-empty__text">
          Ви ще не поставили жодної оцінки. Скористайтеся формою «Оцінити серіал» вище.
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
          <div class="rating-card__top">
            <RouterLink
              class="rating-card__title"
              :to="`/shows/${item.showId}`"
            >
              Серіал #{{ item.showId }}
            </RouterLink>
            <span class="rating-card__score">
              ★ {{ item.userRating }}/10
            </span>
          </div>

          <p class="rating-card__status">
            Статус: {{ WATCHLIST_STATUS_LABELS[item.status] }}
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
  gap: 16px;
  padding: clamp(20px, 4vw, 32px);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  background: var(--bg-surface);
}

.ratings-page__eyebrow {
  margin: 0 0 6px;
  color: #6750c9;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.ratings-page__title {
  margin: 0;
  font-size: clamp(1.6rem, 4vw, 2.4rem);
}

.ratings-page__subtitle {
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
  min-width: 110px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgb(103 80 201 / 10%);
  text-align: center;
}

.ratings-page__stat-value {
  color: #6750c9;
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1.1;
}

.ratings-page__stat-label {
  color: var(--text-secondary);
  font-size: 0.85rem;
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
  padding: 32px 24px;
  border: 1px dashed var(--border-subtle);
  border-radius: 18px;
  background: var(--bg-surface);
  text-align: center;
}

.ratings-empty__text {
  margin: 0;
  color: var(--text-secondary);
}

.ratings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.rating-card {
  display: grid;
  gap: 10px;
  padding: 16px;
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  background: var(--bg-surface);
  transition: opacity 0.2s ease;
}

.rating-card--pending {
  opacity: 0.7;
}

.rating-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.rating-card__title {
  color: var(--text-primary);
  font-size: 1.05rem;
  font-weight: 750;
  text-decoration: none;
}

.rating-card__title:hover {
  color: #6750c9;
  text-decoration: underline;
}

.rating-card__score {
  padding: 2px 10px;
  border-radius: 8px;
  color: #b45309;
  background: rgb(245 158 11 / 15%);
  font-size: 0.9rem;
  font-weight: 700;
}

.rating-card__status {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.rating-card__note {
  margin: 0;
  padding: 8px 12px;
  border-left: 3px solid #6750c9;
  color: var(--text-secondary);
  background: var(--bg-page);
  font-size: 0.88rem;
  font-style: italic;
}

.rating-card__actions {
  display: flex;
  justify-content: flex-end;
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