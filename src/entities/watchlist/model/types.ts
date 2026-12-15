export type WatchlistStatus = 'planned' | 'watching' | 'completed'

export const WATCHLIST_STATUS_LABELS: Record<WatchlistStatus, string> = {
    planned: 'Планую дивитись',
    watching: 'Дивлюсь',
    completed: 'Переглянуто',
}

export interface WatchlistShowSnapshot {
    id: number
    name: string
    image: string | null
    genres: string[]
    premiered: string | null
    rating: number | null
}

export interface WatchlistItem extends WatchlistShowSnapshot {
    status: WatchlistStatus
    userRating: number | null
    note: string
    updatedAt: string
}

export interface AddToWatchlistPayload {
    show: WatchlistShowSnapshot
    status: WatchlistStatus
    note?: string
}

export interface RateShowPayload {
    show: WatchlistShowSnapshot
    userRating: number
    note?: string
}