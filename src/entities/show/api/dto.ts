/**
 * Типи відповідей TVmaze API (DTO).
 * Використовуються лише всередині data-access шару entities/show
 * і не експортуються через публічний API слайсу.
 */

export interface ImageDto {
  medium: string
  original: string
}

export interface NetworkDto {
  id: number
  name: string
  country: { name: string; code: string } | null
}

export interface ShowDto {
  id: number
  name: string
  type: string | null
  language: string | null
  genres: string[]
  status: string | null
  runtime: number | null
  averageRuntime: number | null
  premiered: string | null
  ended: string | null
  officialSite: string | null
  rating: { average: number | null }
  network: NetworkDto | null
  webChannel: NetworkDto | null
  image: ImageDto | null
  summary: string | null
}

export interface SearchResultDto {
  score: number
  show: ShowDto
}

export interface PersonDto {
  id: number
  name: string
  image: ImageDto | null
}

export interface CharacterDto {
  id: number
  name: string
  image: ImageDto | null
}

export interface CastDto {
  person: PersonDto
  character: CharacterDto
}

export interface EpisodeDto {
  id: number
  name: string
  season: number
  number: number | null
  airdate: string | null
  runtime: number | null
  rating: { average: number | null }
  image: ImageDto | null
  summary: string | null
}
