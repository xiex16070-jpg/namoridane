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
const labels: Record<string, [string, string]> = {
  character: ['登場人物', 'Characters'],
  scene: ['場面', 'Setting'],
  mood: ['気分', 'Mood'],
  element: ['モチーフ', 'Motifs'],
  technique: ['描き方', 'Technique'],
  custom: ['その他', 'Other'],
  tag_scene_holiday: ['季節の行事', 'Holidays'],
  tag_scene_school: ['学校・部室', 'School and clubroom'],
  tag_scene_home: ['家での日常', 'At home'],
  tag_scene_outing: ['お出かけ', 'Out and about'],
  tag_mood_happy: ['元気いっぱい', 'High spirits'],
  tag_mood_sleepy: ['眠気・のんびり', 'Sleepy and relaxed'],
  tag_mood_warm: ['ほのぼの', 'Heartwarming'],
  tag_mood_flustered: ['あわて顔・ツッコミ', 'Flustered reactions'],
  tag_elem_sweets: ['お菓子・食べ物', 'Sweets and food'],
  tag_elem_drink: ['飲み物・お茶の時間', 'Drinks and tea breaks'],
  tag_elem_season: ['四季の風物', 'Signs of the seasons'],
  tag_elem_hobby: ['ゲーム・読書', 'Games and reading'],
  tag_elem_fitness: ['運動', 'Exercise'],
  tag_elem_behind: ['制作の舞台裏', 'Behind the scenes'],
}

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
