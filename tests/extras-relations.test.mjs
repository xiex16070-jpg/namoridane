import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { belongsToGroup, CHARACTER_RELATIONS, FACTIONS, relationLayout, RELATION_NODES } from '../src/data/relations'
import { localizedCharacterName, localizedCharacterProfile } from '../src/data/character-locales'
import { CHARACTER_PRESETS } from '../src/lib/constants'

const readJson = (relative) => JSON.parse(fs.readFileSync(new URL(relative, import.meta.url), 'utf8'))
const present = (relative) => fs.statSync(new URL(relative, import.meta.url)).size > 0

describe('其他画作', () => {
  const { items } = readJson('../data/extras.json')
  const { files: posts } = readJson('../data/post-meta.json')

  it('每项有独立标识、来源和可发布的图片', () => {
    expect(items.length).toBeGreaterThan(0)
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length)
    for (const item of items) {
      expect(item.id).toMatch(/\S/)
      expect(item.title, item.id).toMatch(/\S/)
      expect(item.sourceLabel, item.id).toMatch(/\S/)
      expect(new URL(item.sourceUrl).protocol, item.id).toBe('https:')
      if (item.localSource) {
        expect(present(`../images/original/${item.localSource}`), item.id).toBe(true)
        expect(item.thumb, item.id).toMatch(/^extras\/ig\/thumb\/[^/]+\.webp$/)
        expect(item.large, item.id).toMatch(/^extras\/ig\/large\/[^/]+\.webp$/)
        expect(posts[item.localSource]?.permalink, item.id).toBe(item.sourceUrl)
      } else {
        for (const media of new Set([item.thumb, item.large])) {
          expect(present(`../public/${media}`), item.id).toBe(true)
        }
      }
      if (item.authorNote) {
        expect(item.authorNoteZh, item.id).toMatch(/\p{Script=Han}/u)
        if (item.localSource) expect(posts[item.localSource].caption, item.id).toContain(item.authorNote)
      }
      if (item.category === 'anime-visual') {
        expect(['namori', 'anime-promotion'], item.id).toContain(item.artCredit)
        if (new URL(item.sourceUrl).hostname === 'anilist.co') expect(item.artCredit).toBe('anime-promotion')
      }
    }
  })

  it('publishes localized credits and catalogue copy for every illustration', () => {
    const locales = readJson('../data/extras-locales.json')
    for (const item of items.filter((item) => !item.category.endsWith('-manga'))) {
      for (const lang of ['ja', 'en']) {
        for (const field of ['title', 'description', 'sourceLabel', 'badge']) {
          expect(locales[item.id]?.[lang]?.[field]?.trim(), `${item.id} · ${lang} · ${field}`).toBeTruthy()
        }
      }
      if (item.authorNote) expect(locales[item.id].en.authorNote?.trim(), item.id).toBeTruthy()
    }
    const board = items.find((item) => item.id === 'extra_ichijinsha-20th-shikishi')
    expect(board.description).toContain('や行')
    expect(board.artCredit).toBe('namori')
    expect(board.dateType).toBe('exhibition')
  })

  it('两个漫画系列的标准单行本封面从第一卷连续收录，同一出版物只记一次', () => {
    const isbns = new Set()
    for (const category of ['yuruyuri-manga', 'oomuroke-manga']) {
      const volumes = items.filter((item) => item.category === category)
      expect(volumes.length).toBeGreaterThan(0)
      const numbers = volumes.map((item) => Number(/^Vol\.(\d+)$/.exec(item.badge)?.[1])).sort((a, b) => a - b)
      expect(numbers).toEqual(volumes.map((_, index) => index + 1))
      for (const item of volumes) {
        expect(item.dateType, item.id).toBe('publication')
        expect(item.description, item.id).toContain(item.date)
        expect(item.isbn, item.id).toMatch(/^\d{13}$/)
        expect(isbns.has(item.isbn), item.id).toBe(false)
        isbns.add(item.isbn)
      }
    }
  })

  it('links the Yokohama career retrospective and Ichijinsha greeting to their respective sources', () => {
    const exhibition = items.find((item) => item.id === 'extra_namori-20th-nanamori-art-club')
    const greeting = items.find((item) => item.id === 'extra_ichijinsha-20th-shikishi')
    expect(exhibition).toMatchObject({
      category: 'collab-event', dateType: 'exhibition', date: '2026-12-03', dateEnd: '2026-12-16',
    })
    expect(new URL(exhibition.sourceUrl).hostname).toBe('www.yim.co.jp')
    expect(exhibition.additionalSources.map((source) => source.url)).toContain('https://x.com/yryr_omrk_party')
    for (const item of items) {
      for (const source of item.additionalSources ?? []) {
        expect(new URL(source.url).protocol).toBe('https:')
        for (const lang of ['zh', 'ja', 'en']) expect(source.label[lang]?.trim(), item.id).toBeTruthy()
      }
    }
    expect(greeting.sourceUrl).toContain('ichijinsha-20th.com')
    expect(greeting.large).not.toBe(exhibition.large)
  })
})

describe('人物关系网', () => {
  it('预置人物、阵营和连线均可对应，且每位人物至少有一段关系', () => {
    const characters = new Set(RELATION_NODES.map((node) => node.id))
    const factions = new Set(FACTIONS.map((faction) => faction.id))
    expect(characters.size).toBe(RELATION_NODES.length)
    expect(characters).toEqual(new Set(CHARACTER_PRESETS.map((preset) => preset.id)))
    expect(factions.size).toBe(FACTIONS.length)
    for (const node of RELATION_NODES) expect(factions.has(node.faction), node.id).toBe(true)
    expect(new Set(CHARACTER_RELATIONS.map((edge) => edge.id)).size).toBe(CHARACTER_RELATIONS.length)
    const connected = new Set()
    for (const edge of CHARACTER_RELATIONS) {
      expect(edge.from, edge.id).not.toBe(edge.to)
      for (const locale of ['zh', 'ja', 'en']) {
        expect(edge.label[locale], edge.id).toMatch(/\S/)
        expect(edge.detail[locale], edge.id).toMatch(/\S/)
      }
      expect(edge.detail.en, edge.id).not.toMatch(/\p{Script=Han}/u)
      expect(edge.detail.ja, edge.id).toMatch(/[ぁ-んァ-ン]/)
      connected.add(edge.from)
      connected.add(edge.to)
    }
    expect(connected).toEqual(characters)
  })

  it('shows exactly three Omuro sisters, with Sakurako also in the council', () => {
    const sisters = RELATION_NODES.filter((node) => belongsToGroup(node, 'omuro'))
    expect(sisters.map((node) => node.id).sort()).toEqual([
      'char_oomuro_hanako', 'char_oomuro_nadeshiko', 'char_oomuro_sakurako',
    ])
    expect(belongsToGroup(sisters.find((node) => node.id === 'char_oomuro_sakurako'), 'council')).toBe(true)
    for (const { id } of RELATION_NODES) {
      for (const locale of ['zh', 'ja', 'en']) {
        expect(localizedCharacterName(id, locale)).not.toBe(id)
        const profile = localizedCharacterProfile(id, locale)
        for (const value of [profile.role, profile.traits, profile.cv]) expect(value, id).toMatch(/\S/)
        if (locale === 'en') expect(Object.values(profile).join(' '), id).not.toMatch(/\p{Script=Han}/u)
      }
    }
  })

  it('keeps portrait labels inside their groups without overlapping in either layout', () => {
    for (const compact of [false, true]) {
      const { groups, nodes } = relationLayout(compact)
      const halfWidth = compact ? 39 : 58
      for (const [index, node] of nodes.entries()) {
        const { x, y, w, h } = groups.find((group) => group.id === node.faction).zone
        const bottom = node.y + (node.otherFaction || node.household ? 64 : 50)
        expect(node.x - halfWidth, node.id).toBeGreaterThanOrEqual(x)
        expect(node.x + halfWidth, node.id).toBeLessThanOrEqual(x + w)
        expect(node.y - 26, node.id).toBeGreaterThan(y + 26)
        expect(bottom, node.id).toBeLessThanOrEqual(y + h)
        for (const other of nodes.slice(index + 1)) {
          const separate = Math.abs(node.x - other.x) >= halfWidth * 2 ||
            bottom < other.y - 26 || other.y + (other.otherFaction || other.household ? 64 : 50) < node.y - 26
          expect(separate, `${node.id} / ${other.id}`).toBe(true)
        }
      }
    }
  })
})
