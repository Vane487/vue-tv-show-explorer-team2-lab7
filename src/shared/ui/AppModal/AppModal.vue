<script setup lang="ts">
defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()
</script>

<template>
  <div
    v-if="visible"
    class="app-modal"
    role="presentation"
    @click.self="emit('close')"
  >
    <section
      class="app-modal__dialog"
      role="dialog"
      aria-modal="true"
    >
      <header class="app-modal__header">
        <slot name="header" />
        <button
          class="app-modal__close"
          type="button"
          aria-label="Закрити"
          @click="emit('close')"
        >
          ×
        </button>
      </header>
      <div class="app-modal__body">
        <slot />
      </div>
      <footer
        v-if="$slots.footer"
        class="app-modal__footer"
      >
        <slot name="footer" />
      </footer>
    </section>
  </div>
</template>

<style scoped lang="scss">
.app-modal {
  position: fixed;
  z-index: 10;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgb(19 25 48 / 50%);
}

.app-modal__dialog {
  width: min(100%, 520px);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 20px 60px rgb(10 16 40 / 24%);
}

.app-modal__header,
.app-modal__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 20px;
}

.app-modal__body {
  padding: 0 20px 20px;
}

.app-modal__close {
  border: 0;
  color: #202942;
  font-size: 1.5rem;
  cursor: pointer;
  background: transparent;
}
</style>
