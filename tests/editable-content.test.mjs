import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  EDITABLE_PATHS,
  validateArtworkTranslations,
  validateContentDocument,
} from '../src/lib/editable-content.mjs'

const read = (name) => JSON.parse(fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8'))

describe('online content editing', () => {
  it.each(EDITABLE_PATHS)('accepts the checked-in %s', (path) => {
    const doc = read(path)
    expect(() => validateContentDocument(path, doc, doc)).not.toThrow()
  })

  it('checks localized artwork fields against the catalogue while allowing individual cover overrides', () => {
    const manifest = read('data/extras.json')
    const translations = read('data/extras-locales.json')
    const cover = manifest.items.find((item) => item.category.endsWith('-manga'))
    translations[cover.id] = { en: { description: 'Corrected jacket publication date.' } }
    expect(() => validateArtworkTranslations(manifest, translations)).not.toThrow()

    const art = manifest.items.find((item) => !item.category.endsWith('-manga'))
    delete translations[art.id].ja.title
    expect(() => validateArtworkTranslations(manifest, translations)).toThrow(art.id + '.ja.title')
  })

  it('keeps interface placeholders and rejects links in artwork translation fields', () => {
    const path = 'data/site-copy.json'
    const previous = read(path)
    const edited = structuredClone(previous)
    edited.en.extras.count = 'Artwork count'
    expect(() => validateContentDocument(path, edited, previous)).toThrow('placeholder')
    expect(() =>
      validateContentDocument('data/extras-locales.json', {
        demo: { en: { sourceUrl: 'https://example.org' } },
      }),
    ).toThrow('sourceUrl')
  })

  it('requires existing endpoints for every relationship', () => {
    const path = 'data/relationships.json'
    const relationships = read(path)
    relationships.edges[0].from = 'missing_character'
    expect(() => validateContentDocument(path, relationships)).toThrow('endpoints')
  })
})
