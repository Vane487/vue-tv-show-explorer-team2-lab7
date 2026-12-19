<script setup lang="ts">
import Select from 'primevue/select'
import type { ShowGenre } from '../../../entities/show'
import { GENRE_OPTIONS } from '../model/options'

defineProps<{
  modelValue: ShowGenre | null
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: ShowGenre | null]
}>()
</script>

<template>
  <div class="genre-filter">
    <label
      class="genre-filter__label"
      for="genre-filter-select"
    >Жанр</label>
    <Select
      input-id="genre-filter-select"
      :model-value="modelValue"
      :options="GENRE_OPTIONS"
      option-label="label"
      option-value="value"
      :disabled="disabled"
      placeholder="Усі жанри"
      filter
      filter-placeholder="Знайти жанр"
      fluid
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>

<style scoped lang="scss">
.genre-filter {
  display: grid;
  gap: 6px;
}

.genre-filter__label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 700;
}
</style>
