<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <header class="app-header">
    <RouterLink
      class="app-header__brand"
      to="/"
    >TV Show Explorer</RouterLink>
    <span class="app-header__caption">Team 2 · Лабораторна №7</span>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 72px;
  padding: 0 max(16px, calc((100% - 1120px) / 2));
  color: #fff;
  background: linear-gradient(115deg, #212a54, #6648b8);
}

.app-header__brand {
  color: inherit;
  font-size: 1.25rem;
  font-weight: 750;
  text-decoration: none;
}

.app-header__caption {
  color: #ded8ff;
  font-size: 0.9rem;
}

@media (max-width: 520px) {
  .app-header {
    min-height: 88px;
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;
  }
}
</style>
