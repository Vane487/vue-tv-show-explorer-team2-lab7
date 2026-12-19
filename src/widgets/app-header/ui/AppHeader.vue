<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useWatchlistStore } from '../../../entities/watchlist'
import { useTheme } from '../../../shared/lib/theme'

const watchlistStore = useWatchlistStore()
const { theme, toggleTheme } = useTheme()
const route = useRoute()
const isMenuOpen = ref(false)
const menuButton = useTemplateRef('menuButton')
const navigation = useTemplateRef('navigation')

const themeToggleLabel = computed(() =>
  theme.value === 'dark' ? 'Увімкнути світлу тему' : 'Увімкнути темну тему',
)

const menuToggleLabel = computed(() =>
  isMenuOpen.value ? 'Закрити меню' : 'Відкрити меню',
)

function closeMenu() {
  isMenuOpen.value = false
}

async function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
  if (!isMenuOpen.value) return

  await nextTick()
  navigation.value?.querySelector('a')?.focus()
}

function handleEscape() {
  if (!isMenuOpen.value) return
  closeMenu()
  menuButton.value?.focus()
}

function closeIfOutside(event: globalThis.Event) {
  const target = event.target
  if (!(target instanceof globalThis.Node)) return
  if (navigation.value?.contains(target) || menuButton.value?.contains(target)) return
  closeMenu()
}

watch(() => route.fullPath, closeMenu)

watch(isMenuOpen, (open, _, onCleanup) => {
  if (!open) return

  const { document } = globalThis
  const mobile = globalThis.matchMedia('(max-width: 760px)')
  mobile.addEventListener('change', closeMenu)
  document.addEventListener('pointerdown', closeIfOutside)
  document.addEventListener('focusin', closeIfOutside)
  onCleanup(() => {
    mobile.removeEventListener('change', closeMenu)
    document.removeEventListener('pointerdown', closeIfOutside)
    document.removeEventListener('focusin', closeIfOutside)
  })
})
</script>

<template>
  <header
    class="app-header"
    @keydown.esc="handleEscape"
  >
    <RouterLink
      class="app-header__brand"
      to="/"
    >
      <span class="app-header__brand-mark">TV</span>
      <span>Show Explorer</span>
    </RouterLink>

    <nav
      id="main-navigation"
      ref="navigation"
      class="app-header__nav"
      :class="{ 'app-header__nav--open': isMenuOpen }"
      aria-label="Основна навігація"
    >
      <RouterLink
        class="app-header__link"
        to="/shows"
        @click="closeMenu"
      >
        Каталог
      </RouterLink>
      <RouterLink
        class="app-header__link"
        to="/watchlist"
        @click="closeMenu"
      >
        Мій список ({{ watchlistStore.totalCount }})
      </RouterLink>
      <RouterLink
        class="app-header__link"
        to="/my-ratings"
        @click="closeMenu"
      >
        Оцінки ({{ watchlistStore.ratedItems.length }})
      </RouterLink>
    </nav>

    <div class="app-header__tools">
      <button
        class="app-header__theme-toggle"
        type="button"
        :aria-label="themeToggleLabel"
        :title="themeToggleLabel"
        @click="toggleTheme"
      >
        <span aria-hidden="true">{{ theme === 'dark' ? '☀︎' : '☾' }}</span>
      </button>
      <button
        ref="menuButton"
        class="app-header__menu-toggle"
        aria-controls="main-navigation"
        type="button"
        :aria-expanded="isMenuOpen"
        :aria-label="menuToggleLabel"
        :title="menuToggleLabel"
        @click="toggleMenu"
      >
        <span
          class="app-header__menu-icon"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </span>
      </button>
    </div>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  display: grid;
  grid-template-columns: minmax(280px, 1fr) auto auto;
  align-items: center;
  gap: clamp(20px, 3vw, 40px);
  min-height: 72px;
  padding: 0 max(16px, calc((100% - 1120px) / 2));
  color: #fff;
  background: linear-gradient(115deg, #212a54, #6648b8);
}

.app-header__brand {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 10px;
  color: inherit;
  font-family: "Avenir Next", "Trebuchet MS", sans-serif;
  font-size: clamp(1.15rem, 1.7vw, 1.45rem);
  font-weight: 800;
  letter-spacing: -0.05em;
  text-decoration: none;
  white-space: nowrap;
}

.app-header__brand-mark {
  display: grid;
  min-width: 34px;
  min-height: 30px;
  padding: 4px 6px;
  border: 1px solid rgb(255 255 255 / 38%);
  border-radius: 9px;
  place-items: center;
  background: rgb(255 255 255 / 14%);
  font-size: 0.7rem;
  font-weight: 900;
  letter-spacing: 0.08em;
}

.app-header__nav {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-header__tools {
  display: flex;
  align-items: center;
  gap: 12px;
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

.app-header__theme-toggle {
  display: grid;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid rgb(255 255 255 / 36%);
  border-radius: 50%;
  place-items: center;
  color: #fff;
  background: rgb(255 255 255 / 12%);
  font-size: 1.15rem;
  line-height: 1;
  cursor: pointer;
}

.app-header__theme-toggle:hover {
  background: rgb(255 255 255 / 24%);
}

.app-header__theme-toggle:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 2px;
}

.app-header__menu-toggle {
  display: none;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid rgb(255 255 255 / 36%);
  border-radius: 10px;
  place-items: center;
  color: #fff;
  background: rgb(255 255 255 / 12%);
  cursor: pointer;
}

.app-header__menu-toggle:hover {
  background: rgb(255 255 255 / 24%);
}

.app-header__menu-toggle:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 2px;
}

.app-header__menu-icon {
  display: grid;
  gap: 4px;
}

.app-header__menu-icon i {
  display: block;
  width: 18px;
  height: 2px;
  border-radius: 99px;
  background: currentcolor;
}

@media (max-width: 760px) {
  .app-header {
    display: flex;
    position: relative;
    min-height: 72px;
    padding-top: 12px;
    padding-bottom: 12px;
    align-items: center;
    justify-content: space-between;
  }

  .app-header__brand {
    gap: 7px;
    font-size: 1.05rem;
  }

  .app-header__brand-mark {
    min-width: 29px;
    min-height: 27px;
    font-size: 0.62rem;
  }

  .app-header__nav {
    display: none;
  }

  .app-header__nav--open {
    position: absolute;
    z-index: 10;
    top: 100%;
    right: 0;
    left: 0;
    display: grid;
    gap: 8px;
    padding: 12px 16px 16px;
    background: #302562;
    box-shadow: 0 12px 20px rgb(18 12 48 / 24%);
  }

  .app-header__link {
    min-height: 42px;
    display: grid;
    padding: 8px 12px;
    place-items: center;
    text-align: center;
  }

  .app-header__tools {
    margin-left: auto;
  }

  .app-header__menu-toggle {
    display: grid;
  }

}
</style>
