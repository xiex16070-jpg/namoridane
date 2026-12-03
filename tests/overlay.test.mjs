import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { applyPublicOverlay, overlayFingerprint } from '../scripts/lib/overlay.mjs'
import { localizeCatalogue } from '../src/data/catalogue-locales'
import { effectiveDate } from '../src/lib/dates'
import { normalizeUserData } from '../src/lib/storage'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

describe('applyPublicOverlay', () => {
  it('非破坏式合并故事线、角色资料、标签、译文与日期修正，且保留上游已有内容', () => {
    const base = {
      version: 2,
      updatedAt: '2026-04-01T00:00:00.000Z',
      dimensions: [],
      tags: [{ id: 'char_akaza_akari', name: '赤座灯里', dimensionId: 'character', color: '#b0553b' }],
      characters: [{ id: 'char_akaza_akari', profile: { cv: '上游CV', role: '', traits: '' } }],
      storylines: [{ id: 'story_existing', title: '上游故事线', published: true, blocks: [], tags: [] }],
      items: {
        itemA: {
          tags: ['char_akaza_akari'],
          date: { year: 2021, month: 6, day: 2, confirmed: true, source: 'manual' },
          translation: { source: '原文', slots: [{ lang: 'zh', label: '中文', text: '上游译文' }] },
        },
        itemB: {
          tags: ['char_akaza_akari'],
          date: { year: 2021, month: 6, day: 25, confirmed: true, source: 'manual' },
        },
      },
    }

    const overlay = {
      updatedAt: '2026-04-20T00:00:00.000Z',
      tags: [
        { id: 'scene_school', name: '校园日常', dimensionId: 'scene', color: '#5f7663' },
        { id: 'char_akaza_akari', name: '不应覆盖', dimensionId: 'character', color: '#000000' },
      ],
      characters: {
        char_akaza_akari: { cv: '三上枝织', role: '娱乐部一年级', traits: '存在感稀薄的好孩子' },
        char_toshinou_kyouko: { cv: '大坪由佳', role: '娱乐部二年级', traits: '活力核心' },
      },
      storylines: [
        { id: 'story_existing', title: '不应覆盖', published: true, blocks: [], tags: [] },
        {
          id: 'story_new',
          title: '新故事线',
          description: '描述',
          published: true,
          tags: ['日常'],
          blocks: [{ id: 'b1', type: 'image', itemId: 'itemA' }],
          createdAt: '2026-04-20T00:00:00.000Z',
          updatedAt: '2026-04-20T00:00:00.000Z',
        },
      ],
      dateFixes: {
        itemA: { year: 2021, month: 6, day: 24, confirmed: true, source: 'manual' },
      },
      itemTags: {
        itemA: ['scene_school', 'unknown_tag'],
      },
      translations: {
        itemA: { source: '原文', slots: [{ lang: 'zh', label: '中文', text: '本地译文' }, { lang: 'en', label: 'English', text: 'Local translation' }] },
        itemB: { source: 'おはよう', slots: [{ lang: 'zh', label: '中文', text: '早上好' }] },
      },
    }

    const merged = applyPublicOverlay(base, overlay)

    // 不修改原始对象
    expect(base.storylines).toHaveLength(1)
    expect(base.items.itemA.date.day).toBe(2)

    // 标签合并去重
    expect(merged.tags.map((tag) => tag.id)).toEqual(['char_akaza_akari', 'scene_school'])
    expect(merged.tags[0].name).toBe('赤座灯里')

    // 角色简介仅补齐空字段，不覆盖上游已填字段
    const akari = merged.characters.find((c) => c.id === 'char_akaza_akari')
    expect(akari.profile).toEqual({
      cv: '上游CV',
      role: '娱乐部一年级',
      traits: '存在感稀薄的好孩子',
    })
    expect(merged.characters.find((c) => c.id === 'char_toshinou_kyouko')?.profile?.cv).toBe('大坪由佳')

    // 故事线保留上游同 id，追加新 id
    expect(merged.storylines.map((s) => s.id)).toEqual(['story_existing', 'story_new'])
    expect(merged.storylines[0].title).toBe('上游故事线')

    // 日期修正与标签过滤未知项
    expect(merged.items.itemA.date).toMatchObject({ year: 2021, month: 6, day: 24, confirmed: true })
    expect(merged.items.itemA.tags).toEqual(['char_akaza_akari', 'scene_school'])

    // 译文保留上游已有，补齐空白项
    expect(merged.items.itemA.translation.slots[0].text).toBe('上游译文')
    expect(merged.items.itemA.translation.slots.find((slot) => slot.lang === 'en')?.text).toBe('Local translation')
    expect(merged.items.itemB.translation.slots[0].text).toBe('早上好')

    // 指纹稳定且随内容变化
    expect(overlayFingerprint(overlay)).toHaveLength(8)
    expect(overlayFingerprint(overlay)).not.toBe(overlayFingerprint({ ...overlay, updatedAt: '2026-05-01' }))
  })
})

describe('data/overlay.json 数据完整性', () => {
  const publicData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'public.json'), 'utf8'))
  const overlay = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'overlay.json'), 'utf8'))
  const merged = applyPublicOverlay(publicData, overlay)
  const normalized = normalizeUserData(merged)

  it('公开目录保留手写日期修正，两年的灯里生日注释均能按语言读取', () => {
    for (const [id, iso] of [
      ['CQi7_i7tqsa', '2021-06-24'], ['Cg_u1OGvH1Z', '2022-06-07'],
      ['CRwKBIeNlFe', '2021-07-24'], ['ChMUUdlv3d-', '2022-07-24'],
    ]) {
      expect(effectiveDate({}, normalized.items[id])).toMatchObject({ iso, confirmed: true })
    }
    for (const id of ['CRwKBIeNlFe', 'ChMUUdlv3d-']) {
      const slots = normalized.items[id].translation.slots
      for (const [lang, birthday] of [['zh', /生日/], ['ja', /誕生日/], ['en', /birthday/i]]) {
        expect(slots.find((slot) => slot.lang === lang)?.text, id + ' ' + lang).toMatch(birthday)
      }
    }
  })

  it('语言切换保留读者可打开的全部所属故事和原有图文顺序', () => {
    for (const lang of ['zh', 'ja', 'en']) {
      const stories = localizeCatalogue(normalized, lang).storylines
      expect(stories.map((story) => story.id)).toEqual(normalized.storylines.map((story) => story.id))
      for (const [index, story] of stories.entries()) {
        const source = normalized.storylines[index]
        expect(story.blocks.map((block) => [block.id, block.itemId])).toEqual(source.blocks.map((block) => [block.id, block.itemId]))
      }
      const shared = stories.filter((story) => story.blocks.some((block) => block.type === 'image' && block.itemId === 'ChMUUdlv3d-'))
      expect(shared.map((story) => story.id)).toEqual(expect.arrayContaining(['story_atre_party_2022', 'story_diary_birthdays']))
    }
  })

  it('本地故事线均有三语旁白，并且可以打开每一幅插画', () => {
    const curated = new Set(overlay.storylines.map((story) => story.id))
    const locales = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'storyline-locales.json'), 'utf8'))
    expect(curated.size).toBeGreaterThanOrEqual(12)
    const stories = normalized.storylines.filter((story) => curated.has(story.id))
    expect(stories).toHaveLength(curated.size)
    const validIds = new Set(Object.keys(publicData.items).filter((id) =>
      !publicData.items[id].excluded && !publicData.items[id].deleted,
    ))
    for (const story of stories) {
      expect(story.published).toBe(true)
      expect(story.title.trim().length).toBeGreaterThan(0)
      expect(story.blocks.length).toBeGreaterThanOrEqual(4)
      const noteIds = story.blocks.filter((block) => block.type === 'note').map((block) => block.id).sort()
      for (const lang of ['ja', 'en']) {
        const copy = locales[story.id]?.[lang]
        expect(copy?.title?.trim(), story.id + ' ' + lang).toBeTruthy()
        expect(copy?.description?.trim(), story.id + ' ' + lang).toBeTruthy()
        expect(Object.keys(copy.blocks).sort(), story.id + ' ' + lang).toEqual(noteIds)
        for (const id of noteIds) expect(copy.blocks[id].trim(), id + ' ' + lang).toBeTruthy()
      }
      if (story.coverItemId) expect(validIds.has(story.coverItemId)).toBe(true)
      for (const block of story.blocks) {
        if (block.type === 'image') {
          expect(validIds.has(block.itemId)).toBe(true)
        } else {
          expect(block.text?.trim().length).toBeGreaterThan(0)
        }
      }
    }
  })

  it('全部 20 位预置角色具备完整 CV、身份与特点资料', () => {
    const charTags = normalized.tags.filter((tag) => tag.dimensionId === 'character')
    const byId = new Map(normalized.characters.map((c) => [c.id, c]))
    expect(charTags.length).toBeGreaterThanOrEqual(20)
    for (const tag of charTags) {
      const profile = byId.get(tag.id)?.profile
      expect(profile?.cv?.trim(), `${tag.id} cv`).toBeTruthy()
      expect(profile?.role?.trim(), `${tag.id} role`).toBeTruthy()
      expect(profile?.traits?.trim(), `${tag.id} traits`).toBeTruthy()
    }
  })

  it('两季共 1037 天逐日可读，每一天都有日文原文、中日英正文和情境说明', () => {
    const diaryDates = new Map()
    const seasons = [['2021-05-31', '2023-05-30'], ['2024-02-29', '2024-12-31']]
    for (const [id, ann] of Object.entries(normalized.items)) {
      if (ann.excluded || ann.deleted || !ann.date?.confirmed) continue
      const iso = `${ann.date.year}-${String(ann.date.month).padStart(2, '0')}-${String(ann.date.day).padStart(2, '0')}`
      if (!seasons.some(([start, end]) => iso >= start && iso <= end)) continue
      expect(diaryDates.has(iso), `重复日期 ${iso} (${diaryDates.get(iso)} & ${id})`).toBe(false)
      diaryDates.set(iso, id)
      expect(ann.translation?.source?.trim(), id).toBeTruthy()
      const chinese = ann.translation?.slots?.find((slot) => slot.lang === 'zh')
      expect(chinese?.text, id).toMatch(/【情境与补充】\s*\S/)
      for (const [lang, heading] of [['ja', '【場面と背景】'], ['en', '【Scene notes】']]) {
        const text = ann.translation.slots.find((slot) => slot.lang === lang)?.text
        expect(text, id).toContain(heading)
        expect(text.match(/【[^】]+】/g)?.length, id).toBe(chinese.text.match(/【[^】]+】/g)?.length)
      }
    }

    for (const [startIso, endIso] of seasons) {
      const cur = new Date(`${startIso}T00:00:00Z`)
      const end = new Date(`${endIso}T00:00:00Z`)
      while (cur <= end) {
        const iso = cur.toISOString().slice(0, 10)
        expect(diaryDates.has(iso), `缺失日期 ${iso}`).toBe(true)
        cur.setUTCDate(cur.getUTCDate() + 1)
      }
    }
    expect(diaryDates.size).toBe(1037)
  })
})
