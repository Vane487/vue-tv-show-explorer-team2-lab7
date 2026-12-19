<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    type?: 'button' | 'submit'
    disabled?: boolean
    loading?: boolean
  }>(),
  {
    type: 'button',
    disabled: false,
    loading: false,
  },
)
</script>

<template>
  <button
    class="app-button"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading"
  >
    <span
      v-if="loading"
      class="app-button__spinner"
      aria-hidden="true"
    />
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
.app-button[aria-busy="true"] {
  cursor: progress;
  opacity: 0.85;
}

.app-button__spinner {
  display: inline-block;
  width: 0.9em;
  height: 0.9em;
  margin-inline-end: 0.4em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  vertical-align: -0.1em;
}

@media (prefers-reduced-motion: no-preference) {
  .app-button__spinner {
    animation: button-spin 0.8s linear infinite;
  }
}

@keyframes button-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
