<script setup lang="ts">
import { AppButton } from '../../../shared/ui/AppButton'
</script>

<template>
  <section class="project-start">
    <p class="project-start__eyebrow">
      Vue 3 · TypeScript · TVmaze API
    </p>
    <h1 class="project-start__title">
      TV Show Explorer
    </h1>
    <p class="project-start__text">
      Командний застосунок Team 2 для пошуку серіалів, перегляду деталей,
      формування watchlist і власних оцінок.
    </p>
    <div class="project-start__actions">
      <AppButton
        label="Командний проєкт розпочато"
        disabled
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.project-start {
  max-width: 760px;
  padding: clamp(32px, 8vw, 88px);
  border: 1px solid #dce3f0;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 18px 48px rgb(23 32 51 / 8%);
}

.project-start__eyebrow {
  margin: 0 0 12px;
  color: #6750c9;
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.project-start__title {
  margin: 0;
  color: #202942;
  font-size: clamp(2.4rem, 8vw, 4.7rem);
  line-height: 1;
}

.project-start__text {
  max-width: 610px;
  margin: 24px 0 0;
  color: #536076;
  font-size: 1.1rem;
  line-height: 1.6;
}

.project-start__actions {
  margin-top: 32px;
}
</style>
