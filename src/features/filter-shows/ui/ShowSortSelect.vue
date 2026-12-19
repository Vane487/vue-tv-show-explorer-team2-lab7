<script setup lang="ts">
import Select from 'primevue/select'
import type { ShowSortKey } from '../../../entities/show'
import { SORT_OPTIONS } from '../model/options'

defineProps<{
  modelValue: ShowSortKey
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: ShowSortKey]
}>()
</script>

<template>
  <div class="show-sort">
    <label
      class="show-sort__label"
      for="show-sort-select"
    >Сортування</label>
    <Select
      input-id="show-sort-select"
      :model-value="modelValue"
      :options="SORT_OPTIONS"
      option-label="label"
      option-value="value"
      :disabled="disabled"
      fluid
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>

<style scoped lang="scss">
.show-sort {
  display: grid;
  gap: 6px;
}

.show-sort__label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 700;
}
</style>
