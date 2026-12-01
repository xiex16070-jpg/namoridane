import tagCopy from '../../data/tag-locales.json'
import type { Locale } from '../i18n/core'
import type { UserData } from '../types'
import { localizedCharacterName, localizedCharacterProfile } from './character-locales'
import storyCopy from '../../data/storyline-locales.json'

interface StoryCopy {
  title: string
  description: string
  tags: string[]
  blocks: Record<string, string>
}

const stories: Record<string, Partial<Record<'ja' | 'en', StoryCopy>>> = storyCopy
const labels: Record<string, string[]> = tagCopy

export function localizedTagName(tag: Pick<UserData['tags'][number], 'id' | 'dimensionId' | 'name'>, locale: Locale) {
  if (locale === 'zh') return tag.name
  return tag.dimensionId === 'character'
    ? localizedCharacterName(tag.id, locale, tag.name)
    : labels[tag.id]?.[locale === 'ja' ? 0 : 1] ?? tag.name
}

export function localizeCatalogue(data: UserData, locale: Locale) {
  if (locale === 'zh') return data
  const localizedName = (id: string, fallback: string) => labels[id]?.[locale === 'ja' ? 0 : 1] ?? fallback
  return {
    dimensions: data.dimensions.map((dim) => ({ ...dim, name: localizedName(dim.id, dim.name) })),
    tags: data.tags.map((tag) => ({
      ...tag,
      name: localizedTagName(tag, locale),
    })),
    characters: data.characters.map((character) => ({
      ...character,
      profile: localizedCharacterProfile(character.id, locale, character.profile),
    })),
    storylines: data.storylines.map((story) => {
      const copy = stories[story.id]?.[locale]
      if (!copy) return story
      return {
        ...story, title: copy.title, description: copy.description, tags: copy.tags,
        blocks: story.blocks.map((block) => block.type === 'note' && copy.blocks[block.id]
          ? { ...block, text: copy.blocks[block.id] }
          : block),
      }
    }),
  }
}
