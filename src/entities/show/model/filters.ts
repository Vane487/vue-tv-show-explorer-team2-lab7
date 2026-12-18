import type { Show } from './types'

export const SHOW_GENRES = [
  'Action',
  'Adventure',
  'Anime',
  'Children',
  'Comedy',
  'Crime',
  'DIY',
  'Drama',
  'Espionage',
  'Family',
  'Fantasy',
  'Food',
  'History',
  'Horror',
  'Legal',
  'Medical',
  'Music',
  'Mystery',
  'Nature',
  'Romance',
  'Science-Fiction',
  'Sports',
  'Supernatural',
  'Thriller',
  'Travel',
  'War',
  'Western',
] as const

export type ShowGenre = (typeof SHOW_GENRES)[number]

export function isShowGenre(value: string): value is ShowGenre {
  return (SHOW_GENRES as readonly string[]).includes(value)
}

export const SHOW_SORT_KEYS = [
  'default',
  'rating-desc',
  'name-asc',
  'name-desc',
  'year-desc',
  'year-asc',
] as const

export type ShowSortKey = (typeof SHOW_SORT_KEYS)[number]

export function isShowSortKey(value: string): value is ShowSortKey {
  return (SHOW_SORT_KEYS as readonly string[]).includes(value)
}

export function filterShowsByGenre(shows: readonly Show[], genre: ShowGenre | null): Show[] {
  return genre ? shows.filter((show) => show.genres.includes(genre)) : [...shows]
}

function compareNullable(a: number | null, b: number | null, direction: 1 | -1): number {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1

  return (a - b) * direction
}

const nameCollator = new Intl.Collator('uk', { sensitivity: 'base' })

export function sortShows(shows: readonly Show[], sort: ShowSortKey): Show[] {
  const result = [...shows]

  switch (sort) {
    case 'rating-desc':
      return result.sort((a, b) => compareNullable(a.rating, b.rating, -1))
    case 'name-asc':
      return result.sort((a, b) => nameCollator.compare(a.name, b.name))
    case 'name-desc':
      return result.sort((a, b) => nameCollator.compare(b.name, a.name))
    case 'year-desc':
      return result.sort((a, b) => compareNullable(a.year, b.year, -1))
    case 'year-asc':
      return result.sort((a, b) => compareNullable(a.year, b.year, 1))
    case 'default':
      return result
  }
}
