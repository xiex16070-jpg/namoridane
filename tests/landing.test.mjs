import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { it, expect } from 'vitest'
import { writeLandingData } from '../scripts/lib/landing.mjs'
import { TRANSLATION_PARTS, translationPart } from '../src/lib/translation-part.mjs'

it('preserves the public homepage counts, tag order and daily rotation across months', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'namori-landing-'))
  const item = (id, postIndex) => ({
    id,
    postIndex,
    thumb: `images/${id}.webp`,
    publishedAt: '2024-01-01',
  })
  const tags = ['one', 'two'].map((id) => ({ id, dimensionId: 'custom', name: id, color: '#fff' }))
  const dated = (day) => ({ year: 2023, month: 12, day, confirmed: true, source: 'manual' })
  try {
    await writeLandingData(
      directory,
      { items: [item('b', 1), item('a', 0), item('hidden', 0), item('undated', 0)] },
      {
        tags,
        items: {
          b: { reviewed: true, tags: ['one', 'two'], date: dated(31) },
          a: { reviewed: true, tags: ['two'], date: dated(31) },
          hidden: { excluded: true, tags: ['one'] },
          undated: { tags: [] },
        },
      },
    )
    const read = async (name) =>
      JSON.parse(await readFile(path.join(directory, name + '.json'), 'utf8'))
    const summary = await read('landing')
    expect(summary).toMatchObject({
      count: 3,
      tagged: 2,
      tagUses: 3,
      tagCount: 2,
      latest: { id: 'b' },
      yearCounts: { 2023: 2 },
    })
    expect(summary.topTags.map((tag) => tag.id)).toEqual(['two', 'one'])
    expect(summary.monthCounts[0]).toBe(1)
    expect(summary.monthCounts[12]).toBe(2)
    expect((await read('days/12')).map((pick) => pick.id)).toEqual(['a', 'b'])
    expect((await read('days/0'))[0]).toMatchObject({ id: 'undated', iso: '' })
    expect(await read('days/1')).toEqual([])
  } finally {
    await rm(directory, { recursive: true })
  }
})

it('assigns one translation partition to a detail URL and the complete corpus to text search', () => {
  const part = translationPart('item', 'carousel_2')
  expect(Number(part)).toBeGreaterThanOrEqual(0)
  expect(Number(part)).toBeLessThan(TRANSLATION_PARTS)
  expect(translationPart('gallery')).toBe('')
  expect(translationPart('search')).toBe('all')
  expect(translationPart('relations')).toBe('')
})
