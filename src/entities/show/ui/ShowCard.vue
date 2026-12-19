<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { RouteLocationRaw } from 'vue-router'
import type { Show } from '../model/types'

const props = withDefaults(
  defineProps<{
    show: Show
    to: RouteLocationRaw
    maxGenres?: number
  }>(),
  { maxGenres: 3 },
)

const emit = defineEmits<{
  intent: [showId: number]
  intentEnd: [showId: number]
}>()

const meta = computed(() =>
  [props.show.year, props.show.network].filter((part) => part !== null).join(' · '),
)

const visibleGenres = computed(() => props.show.genres.slice(0, props.maxGenres))

const ratingLabel = computed(() =>
  props.show.rating === null ? null : props.show.rating.toFixed(1),
)
</script>

<template>
  <article
    class="show-card"
    @mouseenter="emit('intent', show.id)"
    @focusin="emit('intent', show.id)"
    @mouseleave="emit('intentEnd', show.id)"
    @focusout="emit('intentEnd', show.id)"
  >
    <RouterLink
      class="show-card__link"
      :to="to"
      :aria-label="`Відкрити серіал ${show.name}`"
    >
      <div class="show-card__poster">
        <img
          v-if="show.imageUrl"
          class="show-card__image"
          :src="show.imageUrl"
          :alt="`Постер серіалу ${show.name}`"
          loading="lazy"
          width="210"
          height="295"
        >
        <span
          v-else
          class="show-card__placeholder"
          aria-hidden="true"
        >
          {{ show.name.charAt(0) }}
        </span>

        <span
          v-if="ratingLabel"
          class="show-card__rating"
          :aria-label="`Рейтинг ${ratingLabel}`"
        >
          ★ {{ ratingLabel }}
        </span>
      </div>

      <div class="show-card__body">
        <h3 class="show-card__title">{{ show.name }}</h3>
        <p
          v-if="meta"
          class="show-card__meta"
        >{{ meta }}</p>

        <ul
          v-if="visibleGenres.length"
          class="show-card__genres"
          aria-label="Жанри"
        >
          <li
            v-for="genre in visibleGenres"
            :key="genre"
            class="show-card__genre"
          >{{ genre }}</li>
        </ul>
      </div>
    </RouterLink>

    <div
      v-if="$slots.actions"
      class="show-card__actions"
    >
      <slot
        name="actions"
        :show="show"
      />
    </div>
  </article>
</template>

<style scoped lang="scss">
.show-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  background: var(--bg-surface);
  box-shadow: 0 8px 24px rgb(23 32 51 / 6%);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover,
  &:focus-within {
    transform: translateY(-3px);
    box-shadow: 0 16px 36px rgb(23 32 51 / 12%);
  }
}

.show-card__link {
  display: flex;
  flex: 1;
  flex-direction: column;
  color: inherit;
  text-decoration: none;

  &:focus-visible {
    outline: 3px solid #6648b8;
    outline-offset: -3px;
  }
}

.show-card__poster {
  position: relative;
  aspect-ratio: 210 / 295;
  background: linear-gradient(135deg, #e8e3ff, #d4def5);
}

.show-card__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.show-card__placeholder {
  display: grid;
  height: 100%;
  place-items: center;
  color: #6648b8;
  font-size: 3rem;
  font-weight: 800;
}

.show-card__rating {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 9px;
  border-radius: 999px;
  color: #fff;
  background: rgb(23 32 51 / 82%);
  font-size: 0.85rem;
  font-weight: 700;
}

.show-card__body {
  display: grid;
  gap: 6px;
  padding: 14px 14px 16px;
}

.show-card__title {
  margin: 0;
  color: var(--text-primary);
  font-size: 1rem;
  line-height: 1.3;
}

.show-card__meta {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.85rem;
}

.show-card__genres {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}

.show-card__genre {
  padding: 2px 8px;
  border-radius: 999px;
  color: #4b3c9e;
  background: #f0ecff;
  font-size: 0.75rem;
  font-weight: 600;
}

.show-card__actions {
  padding: 0 14px 14px;
}
:global(.app-dark .show-card__poster) {
  background: linear-gradient(135deg, #2b2350, #1d2a48);
}

:global(.app-dark .show-card__placeholder) {
  color: #b9a6ff;
}

:global(.app-dark .show-card__genre) {
  color: #ddd4ff;
  background: rgb(102 72 184 / 32%);
}
</style>
