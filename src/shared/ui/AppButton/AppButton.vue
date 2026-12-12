<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  {
    type: 'button',
    disabled: false,
  },
)
</script>

<template>
  <button
    class="app-button"
    :type="type"
    :disabled="disabled"
  >
    {{ label }}
  </button>
</template>

<style scoped lang="scss">
.app-button {
  padding: 11px 18px;
  border: 0;
  border-radius: 10px;
  color: #fff;
  font-weight: 750;
  cursor: pointer;
  background: #5d47bd;
}

.app-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
</style>
