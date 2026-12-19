<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useShowDetails } from '../../../entities/show'
import { AppLoader } from '../../../shared/ui/AppLoader'

const route = useRoute()

const showId = computed(() => {
  const id = Number(route.params.id)

  return Number.isInteger(id) && id > 0 ? id : null
})

const {
  show,
  cast,
  episodes,
  isLoading,
  error,
  retry,
} = useShowDetails(showId)
</script>

<template>
  <section class="show-details">
    <RouterLink
      class="show-details__back"
      to="/"
    >
      ← На головну
    </RouterLink>

    <div
      v-if="!showId"
      class="show-details__state"
    >
      <h1 class="show-details__title">
        Некоректний номер серіалу
      </h1>

      <p class="show-details__text">
        Після <code>/shows/</code> в адресі має бути додатне ціле число.
      </p>
    </div>

    <AppLoader
      v-else-if="isLoading"
      class="show-details__state"
    >
      Завантажуємо деталі серіалу…
    </AppLoader>

    <div
      v-else-if="error"
      class="show-details__state"
    >
      <p class="show-details__eyebrow">
        Помилка завантаження
      </p>

      <h1 class="show-details__title">
        Не вдалося отримати дані
      </h1>

      <p class="show-details__text">
        {{ error }}
      </p>

      <button
        class="show-details__retry"
        type="button"
        @click="retry"
      >
        Спробувати ще раз
      </button>
    </div>

    <article
      v-else-if="show"
      class="show-details__card"
    >
      <img
        v-if="show.imageLargeUrl || show.imageUrl"
        :src="show.imageLargeUrl || show.imageUrl || ''"
        :alt="`Постер серіалу ${show.name}`"
        class="show-details__poster"
      >

      <div
        v-else
        class="show-details__poster-placeholder"
      >
        Постер відсутній
      </div>

      <div class="show-details__content">
        <p class="show-details__eyebrow">
          TVmaze
        </p>

        <h1 class="show-details__title">
          {{ show.name }}
        </h1>

        <div
          v-if="show.genres.length"
          class="show-details__genres"
        >
          <span
            v-for="genre in show.genres"
            :key="genre"
            class="show-details__genre"
          >
            {{ genre }}
          </span>
        </div>

        <p class="show-details__text">
          {{ show.summary || 'Опис для цього серіалу відсутній.' }}
        </p>

        <dl class="show-details__meta">
          <div class="show-details__meta-item">
            <dt>Рік прем’єри</dt>
            <dd>{{ show.year ?? '-' }}</dd>
          </div>

          <div class="show-details__meta-item">
            <dt>Рейтинг</dt>
            <dd>{{ show.rating ?? '-' }}</dd>
          </div>

          <div class="show-details__meta-item">
            <dt>Тривалість</dt>
            <dd>{{ show.runtime ? `${show.runtime} хв` : '-' }}</dd>
          </div>

          <div class="show-details__meta-item">
            <dt>Статус</dt>
            <dd>{{ show.status ?? '-' }}</dd>
          </div>
        </dl>

        <a
          v-if="show.officialSite"
          :href="show.officialSite"
          class="show-details__link"
          target="_blank"
          rel="noreferrer"
        >
          Офіційний сайт →
        </a>
      </div>

      <div class="show-details__related">
        <section class="show-details__section">
          <h2 class="show-details__section-title">
            Актори
          </h2>

          <p
            v-if="!cast.length"
            class="show-details__empty"
          >
            Інформація про акторів відсутня.
          </p>

          <ul
            v-else
            class="show-details__cast"
          >
            <li
              v-for="member in cast"
              :key="member.personId"
              class="show-details__cast-item"
            >
              <img
                v-if="member.imageUrl"
                :src="member.imageUrl"
                :alt="member.personName"
                class="show-details__cast-image"
              >

              <div
                v-else
                class="show-details__cast-placeholder"
              >
                {{ member.personName.slice(0, 1) }}
              </div>

              <div>
                <strong>{{ member.personName }}</strong>
                <span>{{ member.characterName }}</span>
              </div>
            </li>
          </ul>
        </section>

        <section class="show-details__section">
          <h2 class="show-details__section-title">
            Епізоди
          </h2>

          <p
            v-if="!episodes.length"
            class="show-details__empty"
          >
            Інформація про епізоди відсутня.
          </p>

          <ol
            v-else
            class="show-details__episodes"
          >
            <li
              v-for="episode in episodes.slice(0, 12)"
              :key="episode.id"
              class="show-details__episode"
            >
              <strong>
                S{{ episode.season }} · E{{ episode.number ?? '-' }} -
                {{ episode.name }}
              </strong>

              <span>
                {{ episode.airdate ?? 'Дата виходу невідома' }}
              </span>
            </li>
          </ol>
        </section>
      </div>
    </article>
  </section>
</template>

<style scoped lang="scss">
.show-details {
  --details-accent: #5041aa;
  --details-tint: #eeeaff;

  width: min(100%, 1120px);
  color: var(--text-primary);
}

:global(.app-dark .show-details) {
  --details-accent: #c9bcff;
  --details-tint: #312d5e;
}

.show-details__back {
  display: inline-flex;
  margin-bottom: 20px;
  color: var(--details-accent);
  font-weight: 700;
  text-decoration: none;
}

.show-details__back:hover {
  text-decoration: underline;
}

.show-details__state,
.show-details__card {
  border: 1px solid var(--border-subtle);
  border-radius: 24px;
  background: var(--bg-surface);
  box-shadow: 0 18px 48px rgb(23 32 51 / 8%);
}

.show-details__state {
  padding: clamp(28px, 6vw, 64px);
}

.show-details__card {
  display: grid;
  grid-template-columns: minmax(220px, 320px) 1fr;
  overflow: hidden;
}

.show-details__poster {
  width: 100%;
  min-height: 100%;
  object-fit: cover;
  background: var(--details-tint);
}

.show-details__poster-placeholder {
  display: grid;
  min-height: 420px;
  place-items: center;
  padding: 24px;
  color: var(--text-secondary);
  background: var(--bg-page);
}

.show-details__content {
  padding: clamp(28px, 5vw, 56px);
}

.show-details__eyebrow {
  margin: 0 0 10px;
  color: var(--details-accent);
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.show-details__title {
  margin: 0;
  font-size: clamp(2rem, 5vw, 3.5rem);
}

.show-details__genres {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
}

.show-details__genre {
  padding: 6px 10px;
  border-radius: 999px;
  color: var(--details-accent);
  font-size: 0.85rem;
  font-weight: 700;
  background: var(--details-tint);
}

.show-details__text {
  margin: 24px 0 0;
  color: var(--text-secondary);
  line-height: 1.65;
}

.show-details__meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 28px 0 0;
}

.show-details__meta-item {
  padding: 14px;
  border-radius: 12px;
  background: var(--bg-page);
}

.show-details__meta-item dt {
  color: var(--text-secondary);
  font-size: 0.8rem;
}

.show-details__meta-item dd {
  margin: 5px 0 0;
  font-weight: 700;
}

.show-details__retry,
.show-details__link {
  display: inline-flex;
  margin-top: 24px;
  padding: 11px 16px;
  border: 0;
  border-radius: 10px;
  color: #fff;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  background: #5041aa;
}

.show-details__related {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  padding: 32px clamp(28px, 5vw, 56px);
  border-top: 1px solid var(--border-subtle);
}

.show-details__section-title {
  margin: 0;
  font-size: 1.3rem;
}

.show-details__empty {
  margin: 14px 0 0;
  color: var(--text-secondary);
}

.show-details__cast,
.show-details__episodes {
  display: grid;
  gap: 12px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.show-details__cast-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.show-details__cast-image,
.show-details__cast-placeholder {
  width: 48px;
  height: 48px;
  border-radius: 50%;
}

.show-details__cast-image {
  object-fit: cover;
}

.show-details__cast-placeholder {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  color: var(--details-accent);
  font-weight: 800;
  background: var(--details-tint);
}

.show-details__cast-item span,
.show-details__episode span {
  display: block;
  margin-top: 4px;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.show-details__episode {
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-page);
}

@media (max-width: 700px) {
  .show-details__back {
    margin-bottom: 16px;
  }

  .show-details__state,
  .show-details__card {
    border-radius: 18px;
  }

  .show-details__card {
    grid-template-columns: 1fr;
  }

  .show-details__poster {
    height: 320px;
    min-height: 0;
    max-height: none;
    object-position: center;
  }

  .show-details__poster-placeholder {
    min-height: 260px;
  }

  .show-details__content {
    padding: 24px 20px;
  }

  .show-details__related {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 28px 20px;
  }
}

@media (max-width: 440px) {
  .show-details__meta {
    grid-template-columns: 1fr;
  }
}
</style>
