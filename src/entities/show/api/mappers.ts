import { stripHtml } from '../../../shared/lib'
import type { CastMember, Episode, Show } from '../model/types'
import type { CastDto, EpisodeDto, ImageDto, ShowDto } from './dto'

/** TVmaze іноді віддає посилання на зображення через http — переводимо на https. */
function secureUrl(url: string | undefined): string | null {
  return url ? url.replace(/^http:\/\//, 'https://') : null
}

function imageUrl(image: ImageDto | null, size: keyof ImageDto = 'medium'): string | null {
  return secureUrl(image?.[size])
}

function yearOf(date: string | null): number | null {
  if (!date) {
    return null
  }

  const year = Number.parseInt(date.slice(0, 4), 10)

  return Number.isNaN(year) ? null : year
}

export function mapShow(dto: ShowDto): Show {
  return {
    id: dto.id,
    name: dto.name,
    genres: dto.genres ?? [],
    language: dto.language,
    status: dto.status,
    year: yearOf(dto.premiered),
    premiered: dto.premiered,
    ended: dto.ended,
    rating: dto.rating?.average ?? null,
    runtime: dto.runtime ?? dto.averageRuntime ?? null,
    network: dto.network?.name ?? dto.webChannel?.name ?? null,
    officialSite: dto.officialSite,
    imageUrl: imageUrl(dto.image),
    imageLargeUrl: imageUrl(dto.image, 'original'),
    summary: stripHtml(dto.summary),
  }
}

export function mapCastMember(dto: CastDto): CastMember {
  return {
    personId: dto.person.id,
    personName: dto.person.name,
    characterName: dto.character.name,
    imageUrl: imageUrl(dto.character.image) ?? imageUrl(dto.person.image),
  }
}

export function mapEpisode(dto: EpisodeDto): Episode {
  return {
    id: dto.id,
    name: dto.name,
    season: dto.season,
    number: dto.number,
    airdate: dto.airdate || null,
    runtime: dto.runtime,
    rating: dto.rating?.average ?? null,
    imageUrl: imageUrl(dto.image),
    summary: stripHtml(dto.summary),
  }
}
