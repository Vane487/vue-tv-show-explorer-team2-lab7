export type WatchlistStatus = 'planned' | 'watching' | 'completed'

export const WATCHLIST_STATUS_LABELS: Record<WatchlistStatus, string> = {
    planned: 'Планую дивитись',
    watching: 'Дивлюсь',
    completed: 'Переглянуто',
}

export interface WatchlistItem {
    showId: number
    status: WatchlistStatus
    userRating: number | null
    note: string
    updatedAt: string
}

export interface AddToWatchlistPayload {
    showId: number
    status: WatchlistStatus
    note?: string
}

export interface RateShowPayload {
    showId: number
    userRating: number
    note?: string
}