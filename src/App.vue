<script setup lang="ts">
import { RouterView } from 'vue-router'
import { AppHeader } from './widgets/app-header'
</script>

<template>
  <div class="app">
    <AppHeader />
    <main class="app__content">
      <RouterView />
    </main>
  </div>
</template>
