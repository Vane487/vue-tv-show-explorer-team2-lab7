<script setup lang="ts">
import { AppButton } from '../AppButton'

const props = withDefaults(
  defineProps<{
    page: number
    hasNext: boolean
    disabled?: boolean
  }>(),
  { disabled: false },
)

const emit = defineEmits<{
  change: [page: number]
}>()

function goTo(page: number): void {
  if (!props.disabled && page >= 1 && page !== props.page) {
    emit('change', page)
  }
}
</script>

<template>
  <nav
    class="app-pagination"
    aria-label="Пагінація"
  >
    <AppButton
      label="← Попередня"
      :disabled="disabled || page <= 1"
      @click="goTo(page - 1)"
    />
    <span
      class="app-pagination__current"
      aria-live="polite"
    >Сторінка {{ page }}</span>
    <AppButton
      label="Наступна →"
      :disabled="disabled || !hasNext"
      @click="goTo(page + 1)"
    />
  </nav>
</template>

<style scoped lang="scss">
.app-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 16px;
}

.app-pagination__current {
  min-width: 110px;
  color: var(--text-primary);
  font-weight: 700;
  text-align: center;
}
</style>
