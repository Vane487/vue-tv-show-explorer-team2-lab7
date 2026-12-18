import { SHOW_GENRES } from '../../../entities/show'
import type { ShowGenre, ShowSortKey } from '../../../entities/show'

export interface SelectOption<T> {
  label: string
  value: T
}

export const SORT_OPTIONS: SelectOption<ShowSortKey>[] = [
  { label: 'За замовчуванням', value: 'default' },
  { label: 'Рейтинг: від вищого', value: 'rating-desc' },
  { label: 'Назва: А → Я', value: 'name-asc' },
  { label: 'Назва: Я → А', value: 'name-desc' },
  { label: 'Спочатку новіші', value: 'year-desc' },
  { label: 'Спочатку старіші', value: 'year-asc' },
]

export const GENRE_OPTIONS: SelectOption<ShowGenre | null>[] = [
  { label: 'Усі жанри', value: null },
  ...SHOW_GENRES.map((genre) => ({ label: genre, value: genre })),
]
