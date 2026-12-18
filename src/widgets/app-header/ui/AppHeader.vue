<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useWatchlistStore } from '../../../entities/watchlist'

const watchlistStore = useWatchlistStore()
</script>

<template>
  <header class="app-header">
    <RouterLink
      class="app-header__brand"
      to="/"
    >TV Show Explorer</RouterLink>

    <nav class="app-header__nav">
      <RouterLink
        class="app-header__link"
        to="/shows"
      >
        Каталог
      </RouterLink>
      <RouterLink
        class="app-header__link"
        to="/watchlist"
      >
        Watchlist ({{ watchlistStore.totalCount }})
      </RouterLink>
      <RouterLink
        class="app-header__link"
        to="/my-ratings"
      >
        Ratings ({{ watchlistStore.ratedItems.length }})
      </RouterLink>
      <span class="app-header__caption">Team 2 · Лабораторна №7</span>
    </nav>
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

.app-header__nav {
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-header__link {
  padding: 6px 12px;
  border-radius: 999px;
  color: #fff;
  background: rgb(255 255 255 / 14%);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
}

.app-header__link.router-link-active {
  background: rgb(255 255 255 / 28%);
}

.app-header__caption {
  color: #ded8ff;
  font-size: 0.9rem;
}

@media (max-width: 520px) {
  .app-header {
    min-height: 88px;
    padding-top: 12px;
    padding-bottom: 12px;
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;
  }

  .app-header__nav {
    width: 100%;
    flex-wrap: wrap;
    gap: 8px;
  }

  .app-header__link {
    white-space: nowrap;
  }

  .app-header__caption {
    width: 100%;
  }
}
</style>