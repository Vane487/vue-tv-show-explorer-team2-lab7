<script setup lang="ts">
import InputText from 'primevue/inputtext'
import { shallowRef, watch } from 'vue'
import { useDebouncedValue } from '../../../shared/lib'

const MAX_LENGTH = 100

const props = withDefaults(
  defineProps<{
    modelValue: string
    delay?: number
  }>(),
  { delay: 400 },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const draft = shallowRef(props.modelValue)
const debounced = useDebouncedValue(draft, props.delay)

function commit(value: string): void {
  const term = value.trim()

  if (term !== props.modelValue) {
    emit('update:modelValue', term)
  }
}

watch(debounced.value, commit)

watch(
  () => props.modelValue,
  (value) => {
    if (value !== draft.value.trim()) {
      debounced.cancel()
      draft.value = value
    }
  },
)

function submitNow(): void {
  debounced.cancel()
  commit(draft.value)
}

function clear(): void {
  debounced.cancel()
  draft.value = ''
  commit('')
}
</script>

<template>
  <form
    class="show-search"
    role="search"
    @submit.prevent="submitNow"
  >
    <label
      class="show-search__label"
      for="show-search-input"
    >Пошук серіалу</label>
    <div class="show-search__field">
      <InputText
        id="show-search-input"
        v-model="draft"
        class="show-search__input"
        type="search"
        placeholder="Наприклад, Breaking Bad"
        autocomplete="off"
        :maxlength="MAX_LENGTH"
        fluid
        @keydown.esc="clear"
      />
      <button
        v-if="draft"
        type="button"
        class="show-search__clear"
        aria-label="Очистити пошук"
        @click="clear"
      >
        ×
      </button>
    </div>
  </form>
</template>

<style scoped lang="scss">
.show-search {
  display: grid;
  gap: 6px;
}

.show-search__label {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 700;
}

.show-search__field {
  position: relative;
}

.show-search__input {
  padding-right: 40px;

  &::-webkit-search-cancel-button {
    display: none;
  }
}

.show-search__clear {
  position: absolute;
  top: 50%;
  right: 8px;
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: var(--text-secondary);
  background: transparent;
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;
  transform: translateY(-50%);

  &:hover,
  &:focus-visible {
    background: var(--border-subtle);
  }
}
</style>
