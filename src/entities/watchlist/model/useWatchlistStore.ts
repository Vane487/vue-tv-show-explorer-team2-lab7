import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type {
    AddToWatchlistPayload,
    RateShowPayload,
    WatchlistItem,
    WatchlistStatus,
} from './types'

const WATCHLIST_STORAGE_KEY = 'tv-explorer:watchlist:v1'

function loadWatchlistFromStorage(): WatchlistItem[] {
    try {
        const raw = localStorage.getItem(WATCHLIST_STORAGE_KEY)
        if (!raw) {
            return []
        }
        const parsed: unknown = JSON.parse(raw)
        if (!Array.isArray(parsed)) {
            return []
        }
        return parsed as WatchlistItem[]
    } catch {
        return []
    }
}

export const useWatchlistStore = defineStore('watchlist', () => {
    const items = ref<WatchlistItem[]>(loadWatchlistFromStorage())

    watch(
        items,
        (nextItems) => {
            try {
                localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(nextItems))
            } catch {
                // Ignore storage quota errors
            }
        },
        { deep: true },
    )

    const totalCount = computed(() => items.value.length)

    const plannedItems = computed(() =>
        items.value.filter((item) => item.status === 'planned'),
    )

    const watchingItems = computed(() =>
        items.value.filter((item) => item.status === 'watching'),
    )

    const completedItems = computed(() =>
        items.value.filter((item) => item.status === 'completed'),
    )

    const ratedItems = computed(() =>
        items.value
            .filter((item) => item.userRating !== null)
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    )

    const averageUserRating = computed(() => {
        if (ratedItems.value.length === 0) {
            return null
        }
        const sum = ratedItems.value.reduce(
            (acc, item) => acc + (item.userRating ?? 0),
            0,
        )
        return Number((sum / ratedItems.value.length).toFixed(1))
    })

    function getItemById(showId: number): WatchlistItem | undefined {
        return items.value.find((item) => item.id === showId)
    }

    function isInWatchlist(showId: number): boolean {
        return items.value.some((item) => item.id === showId)
    }

    function addOrUpdateWatchlist(payload: AddToWatchlistPayload): void {
        const existing = getItemById(payload.show.id)
        const now = new Date().toISOString()

        if (existing) {
            existing.status = payload.status
            if (payload.note !== undefined) {
                existing.note = payload.note.trim()
            }
            existing.updatedAt = now
            return
        }

        items.value.unshift({
            ...payload.show,
            status: payload.status,
            userRating: null,
            note: payload.note?.trim() ?? '',
            updatedAt: now,
        })
    }

    function updateStatus(showId: number, status: WatchlistStatus): void {
        const existing = getItemById(showId)
        if (!existing) {
            return
        }
        existing.status = status
        existing.updatedAt = new Date().toISOString()
    }

    function rateShow(payload: RateShowPayload): void {
        const existing = getItemById(payload.show.id)
        const now = new Date().toISOString()

        if (existing) {
            existing.userRating = payload.userRating
            if (payload.note !== undefined) {
                existing.note = payload.note.trim()
            }
            existing.updatedAt = now
            return
        }

        items.value.unshift({
            ...payload.show,
            status: 'completed',
            userRating: payload.userRating,
            note: payload.note?.trim() ?? '',
            updatedAt: now,
        })
    }

    function removeRating(showId: number): void {
        const existing = getItemById(showId)
        if (!existing) {
            return
        }
        existing.userRating = null
        existing.updatedAt = new Date().toISOString()
    }

    function removeFromWatchlist(showId: number): void {
        items.value = items.value.filter((item) => item.id !== showId)
    }

    return {
        items,
        totalCount,
        plannedItems,
        watchingItems,
        completedItems,
        ratedItems,
        averageUserRating,
        getItemById,
        isInWatchlist,
        addOrUpdateWatchlist,
        updateStatus,
        rateShow,
        removeRating,
        removeFromWatchlist,
    }
})