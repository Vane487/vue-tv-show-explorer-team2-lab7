/** Доменні моделі, з якими працює UI. Не залежать від формату TVmaze. */

export interface Show {
  id: number
  name: string
  genres: string[]
  language: string | null
  status: string | null
  /** Рік прем’єри (для відображення та сортування). */
  year: number | null
  premiered: string | null
  ended: string | null
  rating: number | null
  runtime: number | null
  network: string | null
  officialSite: string | null
  imageUrl: string | null
  imageLargeUrl: string | null
  /** Опис без HTML-тегів. */
  summary: string
}

export interface CastMember {
  personId: number
  personName: string
  characterName: string
  imageUrl: string | null
}

export interface Episode {
  id: number
  name: string
  season: number
  number: number | null
  airdate: string | null
  runtime: number | null
  rating: number | null
  imageUrl: string | null
  summary: string
}

export interface ShowsPage {
  shows: Show[]
  /** Номер сторінки каталогу (починається з 1). */
  page: number
  /** TVmaze не повертає загальну кількість, тому знаємо лише, чи є наступна сторінка. */
  hasNextPage: boolean
}
