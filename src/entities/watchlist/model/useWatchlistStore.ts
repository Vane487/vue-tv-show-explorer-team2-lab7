import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type {
    AddToWatchlistPayload,
    RateShowPayload,
    WatchlistItem,
    WatchlistStatus,
} from './types'

const WATCHLIST_STORAGE_KEY = 'tv-explorer:watchlist:v1'
const MUTATION_DELAY_MS = 250

function wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
        globalThis.setTimeout(resolve, ms)
    })
}

export const useWatchlistStore = defineStore(
    'watchlist',
    () => {
        const items = ref<WatchlistItem[]>([])
        const pendingIds = ref<number[]>([])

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
            return items.value.find((item) => item.showId === showId)
        }

        function isInWatchlist(showId: number): boolean {
            return items.value.some((item) => item.showId === showId)
        }

        function isPending(showId: number): boolean {
            return pendingIds.value.includes(showId)
        }

        async function runWithPending(showId: number, action: () => void): Promise<void> {
            if (isPending(showId)) {
                return
            }
            pendingIds.value = [...pendingIds.value, showId]
            try {
                await wait(MUTATION_DELAY_MS)
                action()
            } finally {
                pendingIds.value = pendingIds.value.filter((id) => id !== showId)
            }
        }

        async function addOrUpdateWatchlist(payload: AddToWatchlistPayload): Promise<void> {
            await runWithPending(payload.showId, () => {
                const existing = getItemById(payload.showId)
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
                    showId: payload.showId,
                    status: payload.status,
                    userRating: null,
                    note: payload.note?.trim() ?? '',
                    updatedAt: now,
                })
            })
        }

        async function updateStatus(showId: number, status: WatchlistStatus): Promise<void> {
            await runWithPending(showId, () => {
                const existing = getItemById(showId)
                if (!existing) {
                    return
                }
                existing.status = status
                existing.updatedAt = new Date().toISOString()
            })
        }

        async function rateShow(payload: RateShowPayload): Promise<void> {
            await runWithPending(payload.showId, () => {
                const existing = getItemById(payload.showId)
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
                    showId: payload.showId,
                    status: 'completed',
                    userRating: payload.userRating,
                    note: payload.note?.trim() ?? '',
                    updatedAt: now,
                })
            })
        }

        async function removeRating(showId: number): Promise<void> {
            await runWithPending(showId, () => {
                const existing = getItemById(showId)
                if (!existing) {
                    return
                }
                existing.userRating = null
                existing.updatedAt = new Date().toISOString()
            })
        }

        async function removeFromWatchlist(showId: number): Promise<void> {
            await runWithPending(showId, () => {
                items.value = items.value.filter((item) => item.showId !== showId)
            })
        }

        return {
            items,
            pendingIds,
            totalCount,
            plannedItems,
            watchingItems,
            completedItems,
            ratedItems,
            averageUserRating,
            getItemById,
            isInWatchlist,
            isPending,
            addOrUpdateWatchlist,
            updateStatus,
            rateShow,
            removeRating,
            removeFromWatchlist,
        }
    },
    {
        persist: {
            key: WATCHLIST_STORAGE_KEY,
            pick: ['items'],
            serializer: {
                serialize: JSON.stringify,
                deserialize: (raw: string) => {
                    const parsed: unknown = JSON.parse(raw)
                    if (Array.isArray(parsed)) {
                        return { items: parsed }
                    }
                    return (parsed && typeof parsed === 'object' ? parsed : {}) as Record<string, unknown>
                },
            },
        },
    },
)