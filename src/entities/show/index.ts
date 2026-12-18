// Публічний API слайсу entities/show. DTO та mapper-и назовні не експортуються.
export { showRepository } from './api/showRepository'
export type { ShowRepository } from './api/showRepository'
export type { CastMember, Episode, Show, ShowsPage } from './model/types'
export { useShowDetails } from './model/useShowDetails'
export {
  SHOW_GENRES,
  SHOW_SORT_KEYS,
  filterShowsByGenre,
  isShowGenre,
  isShowSortKey,
  sortShows,
} from './model/filters'
export type { ShowGenre, ShowSortKey } from './model/filters'
export { useShows } from './model/useShows'
export type { RequestStatus, ShowsQuery } from './model/useShows'
export { default as ShowCard } from './ui/ShowCard.vue'
