<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="not-found">
    <p class="not-found__code">
      404
    </p>
    <h1 class="not-found__title">
      Сторінку не знайдено
    </h1>
    <RouterLink
      class="not-found__link"
      to="/"
    >Повернутися на головну</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  text-align: center;
}

.not-found__code {
  margin: 0;
  color: #6750c9;
  font-size: 5rem;
  font-weight: 850;
}

.not-found__title {
  margin: 0 0 20px;
}

.not-found__link {
  color: #5d47bd;
  font-weight: 750;
}
</style>
