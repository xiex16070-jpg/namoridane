import characterCopy from '../../data/character-locales.json'
import { CHARACTER_PRESETS, presetCharacterProfile } from '../lib/constants'
import type { Locale } from '../i18n/core'
import type { CharacterProfile } from '../types'

type Localized = Record<'en' | 'ja', string>
interface CharacterCopy {
  name: Localized
  cv: Localized
  role: Localized
  traits: Localized
}

// Japanese character and voice credits: https://mediaarts-db.artmuseums.go.jp/id/C15726
// The three Omuro sisters: https://ohmuroke.com/?id=character
export const CHARACTER_COPY: Readonly<Record<string, CharacterCopy>> = characterCopy

export function localizedCharacterName(id: string, locale: Locale, fallback?: string): string {
  if (locale === 'zh') return fallback ?? CHARACTER_PRESETS.find((entry) => entry.id === id)?.name ?? id
  return CHARACTER_COPY[id]?.name[locale] ?? fallback ?? id
}

export function localizedCharacterProfile(id: string, locale: Locale, profile?: CharacterProfile): CharacterProfile | undefined {
  const copy = CHARACTER_COPY[id]
  if (locale === 'zh') return profile ?? presetCharacterProfile(id)
  if (!copy) return profile
  return { role: copy.role[locale], cv: copy.cv[locale], traits: copy.traits[locale] }
}
