import type { Locale } from '../../i18n'

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json }
export type Words = readonly [string, string, string]
export const local = (words: Words, locale: Locale) => words[locale === 'zh' ? 0 : locale === 'ja' ? 1 : 2]
export const isMap = (value: Json | undefined): value is Record<string, Json> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const section = (id: string, group: Words, file: string, path: string, label: Words) => ({
  id, group, file: 'data/' + file + '.json', path, label,
})
const art: Words = ['其他画作', 'その他のイラスト', 'Other artwork']
const diary: Words = ['绘日记', '絵日記', 'Picture diaries']
const cast: Words = ['人物与关系网', '人物と相関図', 'Characters and relationships']
const catalog: Words = ['故事与分类', 'ストーリーと分類', 'Stories and categories']
const site: Words = ['站点文案', 'サイトの文章', 'Site text']
export const sections = [
  section('art', art, 'extras', 'items', ['画作资料与中文简介', '作品情報・中国語の解説', 'Artwork records and Chinese descriptions']),
  section('art-copy', art, 'extras-locales', '', ['画作日英译文', '作品の日本語・英語訳', 'Japanese and English artwork text']),
  section('translations', diary, 'overlay', 'translations', ['日记原文与译文', '絵日記の原文と翻訳', 'Diary text and translations']),
  section('posts', diary, 'post-meta', 'files', ['原帖文案与链接', '元の投稿文とリンク', 'Original posts and links']),
  section('entries', diary, 'public', 'items', ['日期与基础标注', '日付・基本情報', 'Dates and annotations']),
  section('dates', diary, 'overlay', 'dateFixes', ['日期校正', '日付の訂正', 'Date corrections']),
  section('item-tags', diary, 'overlay', 'itemTags', ['补充标签', '追加タグ', 'Additional diary tags']),
  section('excluded', diary, 'public', 'excludedIds', ['公开档案排除名单', '公開対象外の一覧', 'Excluded diary IDs']),
  section('profiles', cast, 'character-locales', '', ['角色日英译名与介绍', '人物名・紹介の日本語・英語訳', 'Japanese and English character profiles']),
  section('characters', cast, 'public', 'characters', ['人物头像与封面', '人物のアイコンとカバー', 'Character portraits and covers']),
  section('profile-base', cast, 'overlay', 'characters', ['角色资料补充', '人物情報の補足', 'Additional character profiles']),
  section('edges', cast, 'relationships', 'edges', ['人物关系', '人物のつながり', 'Relationships']),
  section('nodes', cast, 'relationships', 'nodes', ['关系网人物', '相関図の人物', 'Map characters']),
  section('factions', cast, 'relationships', 'factions', ['关系网分区', '相関図のグループ', 'Map groups']),
  section('kinds', cast, 'relationships', 'kinds', ['关系类型', '関係の種類', 'Relationship types']),
  section('stories', catalog, 'overlay', 'storylines', ['主题故事线', 'テーマ別ストーリー', 'Themed storylines']),
  section('story-copy', catalog, 'storyline-locales', '', ['故事线日英译文', 'ストーリーの日本語・英語訳', 'Japanese and English story text']),
  section('base-stories', catalog, 'public', 'storylines', ['基础故事线', '基本ストーリー', 'Base storylines']),
  section('tags', catalog, 'public', 'tags', ['基础标签', '基本タグ', 'Base tags']),
  section('extra-tags', catalog, 'overlay', 'tags', ['扩展标签', '追加の分類タグ', 'Additional category tags']),
  section('tag-copy', catalog, 'tag-locales', '', ['标签日英译文', 'タグの日本語・英語訳', 'Japanese and English tag names']),
  section('dimensions', catalog, 'public', 'dimensions', ['标签分类', 'タグの分類', 'Tag dimensions']),
  section('settings', site, 'site-copy', 'settings', ['全站链接与维护者', 'サイト共通リンクと運営者', 'Site links and maintainer']),
  section('site-zh', site, 'site-copy', 'zh', ['中文界面、关于与联系方式', '中国語の画面・サイト案内・連絡先', 'Chinese interface, About and contact details']),
  section('site-ja', site, 'site-copy', 'ja', ['日文界面、关于与联系方式', '日本語の画面・サイト案内・連絡先', 'Japanese interface, About and contact details']),
  section('site-en', site, 'site-copy', 'en', ['英文界面、关于与联系方式', '英語の画面・サイト案内・連絡先', 'English interface, About and contact details']),
]
export type Section = typeof sections[number]
export type Row = { key: string; id: string; title: string; search: string; value: Json }
export const validKey = (name: string) => !!name.trim() && !['__proto__', 'prototype', 'constructor'].includes(name.trim())

export function collection(document: Json, section: Section): Json | undefined {
  return section.path && isMap(document) ? document[section.path] : document
}

function titleFor(value: Json, locale: Locale): string {
  if (typeof value === 'string') return value.split('\n')[0].slice(0, 110)
  if (Array.isArray(value)) return ''
  if (!isMap(value)) return ''
  for (const key of ['title', 'name', 'label', 'source', 'caption', 'role', locale, 'en', 'ja', 'zh']) {
    const part = value[key]
    if (typeof part === 'string' && part.trim()) return part.trim().split('\n')[0].slice(0, 110)
    if (isMap(part)) {
      const text = part[locale] || part.title || part.name || part.zh || part.ja || part.en
      if (typeof text === 'string' && text.trim()) return text.split('\n')[0].slice(0, 110)
    }
  }
  return ''
}
export function listRows(document: Json, section: Section, locale: Locale): Row[] {
  const data = collection(document, section)
  if (!data || typeof data !== 'object') return []
  return Object.entries(data).map(([key, value]: [string, Json]) => {
    const id = isMap(value) && typeof value.id === 'string' ? value.id : key
    return { key, id, title: titleFor(value, locale) || id, search: (id + ' ' + JSON.stringify(value)).toLowerCase(), value }
  })
}

export function updateRecord(document: Json, section: Section, key: string, value: Json): Json {
  const old = collection(document, section)
  let result: Json
  if (Array.isArray(old)) {
    result = [...old]
    result[Number(key)] = value
  } else {
    if (!isMap(old)) throw new Error('Invalid document structure')
    result = { ...old, [key]: value }
  }
  return section.path && isMap(document) ? { ...document, [section.path]: result } : result
}

export function deleteRecord(document: Json, section: Section, key: string): Json {
  const old = collection(document, section)
  let result: Json
  if (Array.isArray(old)) {
    const idx = Number(key)
    result = old.filter((_, i) => i !== idx)
  } else {
    if (!isMap(old)) throw new Error('Invalid document structure')
    const next = { ...old }
    delete next[key]
    result = next
  }
  return section.path && isMap(document) ? { ...document, [section.path]: result } : result
}

export function blankValue(example?: Json): Json {
  if (Array.isArray(example)) return []
  if (isMap(example)) return Object.fromEntries(Object.entries(example).map(([k, v]) => [k, blankValue(v)]))
  if (typeof example === 'number') return 0
  if (typeof example === 'boolean') return false
  if (example === null) return null
  return ''
}
