<template>
  <p
    class="app-loader"
    role="status"
  >
    <slot>Завантаження…</slot>
  </p>
</template>

<style scoped>
.app-loader {
  display: grid;
  justify-items: center;
  gap: 12px;
  margin: 0;
  color: var(--text-primary);
  font-weight: 600;
  text-align: center;
}

.app-loader::before {
  content: '';
  width: 28px;
  height: 28px;
  border: 3px solid var(--border-subtle);
  border-top-color: #8872ef;
  border-radius: 50%;
}

@media (prefers-reduced-motion: no-preference) {
  .app-loader::before {
    animation: spin 0.8s linear infinite;
  }
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
</style>
