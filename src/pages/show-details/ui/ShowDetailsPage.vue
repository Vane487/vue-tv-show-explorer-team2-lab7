<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const showId = computed(() => {
  const id = Number(route.params.id)

  return Number.isInteger(id) && id > 0 ? id : null
})
</script>

<template>
  <section class="show-details">
    <RouterLink class="show-details__back" to="/">
      ← На головну
    </RouterLink>

    <div v-if="showId" class="show-details__content">
      <p class="show-details__eyebrow">TV Show Explorer</p>

      <h1 class="show-details__title">
        Сторінка серіалу №{{ showId }}
      </h1>

      <p class="show-details__text">
        Номер серіалу взято з адреси сторінки. Після додавання Repository
        сюди будуть підключені дані TVmaze: назва, опис, актори та епізоди.
      </p>

      <div class="show-details__preview">
        <span class="show-details__line show-details__line--title" />
        <span class="show-details__line" />
        <span class="show-details__line show-details__line--short" />
      </div>
    </div>

    <div v-else class="show-details__content">
      <p class="show-details__eyebrow">Помилка адреси</p>

      <h1 class="show-details__title">
        Некоректний номер серіалу
      </h1>

      <p class="show-details__text">
        Після <code>/shows/</code> в адресі має бути додатне ціле число.
      </p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.show-details {
  width: min(100%, 960px);
}

.show-details__back {
  display: inline-flex;
  margin-bottom: 20px;
  color: #5041aa;
  font-weight: 700;
  text-decoration: none;
}

.show-details__back:hover {
  text-decoration: underline;
}

.show-details__content {
  padding: clamp(28px, 6vw, 64px);
  border: 1px solid #dce3f0;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 18px 48px rgb(23 32 51 / 8%);
}

.show-details__eyebrow {
  margin: 0 0 10px;
  color: #6750c9;
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.show-details__title {
  margin: 0;
  color: #202942;
  font-size: clamp(2rem, 6vw, 3.5rem);
}

.show-details__text {
  max-width: 650px;
  margin: 20px 0 0;
  color: #536076;
  font-size: 1.05rem;
  line-height: 1.6;
}

.show-details__preview {
  display: grid;
  gap: 12px;
  margin-top: 32px;
  padding: 24px;
  border-radius: 16px;
  background: #f4f1ff;
}

.show-details__line {
  display: block;
  width: 100%;
  height: 14px;
  border-radius: 999px;
  background: #d8d1fb;
}

.show-details__line--title {
  width: 55%;
  height: 22px;
  background: #bdb0f7;
}

.show-details__line--short {
  width: 72%;
}
</style>