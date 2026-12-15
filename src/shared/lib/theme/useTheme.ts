import { computed, ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark'

const THEME_STORAGE_KEY = 'tv-explorer:theme:v1'
const DARK_CLASS = 'app-dark'

function getInitialTheme(): ThemeMode {
    try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY)
        if (saved === 'light' || saved === 'dark') {
            return saved
        }
    } catch {
        // Ignore storage access errors
    }

    if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
        return 'dark'
    }

    return 'light'
}

const theme = ref<ThemeMode>(getInitialTheme())
let initialized = false

function applyThemeToDocument(mode: ThemeMode): void {
    if (typeof document === 'undefined') {
        return
    }
    document.documentElement.classList.toggle(DARK_CLASS, mode === 'dark')
}

export function useTheme() {
    if (!initialized) {
        applyThemeToDocument(theme.value)
        watch(theme, (nextTheme) => {
            applyThemeToDocument(nextTheme)
            try {
                localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
            } catch {
                // Ignore storage quota errors
            }
        })
        initialized = true
    }

    const isDark = computed(() => theme.value === 'dark')

    function toggleTheme(): void {
        theme.value = theme.value === 'dark' ? 'light' : 'dark'
    }

    function setTheme(mode: ThemeMode): void {
        theme.value = mode
    }

    return {
        theme,
        isDark,
        toggleTheme,
        setTheme,
    }
}