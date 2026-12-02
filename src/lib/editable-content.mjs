// Only published JSON documents are editable through the online repository editor.
export const EDITABLE_PATHS = Object.freeze([
  'data/extras.json',
  'data/extras-locales.json',
  'data/public.json',
  'data/overlay.json',
  'data/post-meta.json',
  'data/storyline-locales.json',
  'data/character-locales.json',
  'data/tag-locales.json',
  'data/relationships.json',
  'data/site-copy.json',
])

const locales = ['zh', 'ja', 'en']
const artworkCategories = [
  'yuruyuri-manga',
  'oomuroke-manga',
  'art-book',
  'anime-visual',
  'celebration',
  'collab-event',
  'sketch-making',
]
const required = (condition, at, reason) => {
  if (!condition) throw new Error(at + ' · ' + reason)
}
const object = (value, at) =>
  required(
    value !== null && typeof value === 'object' && !Array.isArray(value),
    at,
    'expected an object',
  )
const list = (value, at) => required(Array.isArray(value), at, 'expected a list')
const string = (value, at) => required(typeof value === 'string', at, 'expected text')
const title = (value, at) =>
  required(typeof value === 'string' && value.trim(), at, 'text is required')
const number = (value, at) => required(Number.isFinite(value), at, 'expected a finite number')
const bool = (value, at) => required(typeof value === 'boolean', at, 'expected true or false')
const id = (value, at) =>
  required(typeof value === 'string' && /^[\w-]+$/.test(value), at, 'invalid ID')
const oneOf = (choices, value, at) =>
  required(choices.includes(value), at, 'expected one of ' + choices.join(', '))

function fields(value, at, validators) {
  object(value, at)
  for (const [name, validate] of Object.entries(validators)) {
    const key = name.replace(/\?$/, '')
    if (name !== key && !Object.hasOwn(value, key)) continue
    validate(value[key], at + '.' + key)
  }
}
function entries(value, at, validate) {
  object(value, at)
  for (const [key, entry] of Object.entries(value)) validate(entry, at + '.' + key, key)
}
function rows(value, at, validate, idField) {
  list(value, at)
  const seen = new Set()
  value.forEach((row, index) => {
    const rowPath = at + '[' + index + ']'
    validate(row, rowPath)
    if (idField) {
      const key = row[idField]
      id(key, rowPath + '.' + idField)
      required(!seen.has(key), rowPath, 'duplicate ID ' + key)
      seen.add(key)
    }
  })
}
const strings = (value, at) => rows(value, at, string)
const ids = (value, at) => rows(value, at, id)
const localized = (value, at) => fields(value, at, { zh: title, ja: title, en: title })
function href(value, at, allowEmail = false) {
  string(value, at)
  let url
  try {
    url = new globalThis.URL(value)
  } catch {
    throw new Error(at + ' · invalid URL')
  }
  required(
    url.protocol === 'https:' || (allowEmail && url.protocol === 'mailto:'),
    at,
    'expected HTTPS' + (allowEmail ? ' or mailto' : ''),
  )
  required(!url.username && !url.password, at, 'credentials are not accepted in links')
}
function iso(value, at) {
  required(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value), at, 'use YYYY-MM-DD')
  const parsed = new Date(value + 'T00:00:00Z')
  required(
    Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value,
    at,
    'invalid calendar date',
  )
}
function dateOverride(value, at) {
  fields(value, at, {
    year: number,
    month: number,
    day: number,
    confirmed: bool,
    source: (v, p) => oneOf(['manual', 'published', 'inferred'], v, p),
  })
  iso(
    [value.year, String(value.month).padStart(2, '0'), String(value.day).padStart(2, '0')].join(
      '-',
    ),
    at,
  )
}
function rejectUnsafeKeys(value, at) {
  if (value === null || typeof value !== 'object') return
  for (const [key, item] of Object.entries(value)) {
    required(!['__proto__', 'prototype', 'constructor'].includes(key), at, 'reserved field name')
    rejectUnsafeKeys(item, at + '.' + key)
  }
}

function artworkImage(value, at) {
  required(
    typeof value === 'string' &&
      /^extras\/(?:[\w-]+\/)*[\w.-]+\.(?:jpe?g|png|webp|gif|avif)$/i.test(value),
    at,
    'expected a relative image path under extras/',
  )
}
function artwork(value, at) {
  fields(value, at, {
    id,
    title,
    category: (v, p) => oneOf(artworkCategories, v, p),
    date: iso,
    'dateEnd?': iso,
    series: title,
    thumb: artworkImage,
    large: artworkImage,
    description: title,
    sourceLabel: title,
    sourceUrl: href,
    'imageSourceUrl?': href,
    'dateType?': (v, p) =>
      oneOf(['publication', 'post', 'announcement', 'exhibition', 'release'], v, p),
    'artCredit?': (v, p) => oneOf(['namori', 'anime-promotion'], v, p),
    'isbn?': (v, p) => required(/^\d{13}$/.test(v), p, 'expected a 13-digit ISBN'),
    'additionalSources?': (v, p) =>
      rows(v, p, (source, key) => fields(source, key, { url: href, label: localized })),
  })
  for (const key of ['copyright', 'subtitle', 'authorNote', 'authorNoteZh', 'badge'])
    if (key in value) string(value[key], at + '.' + key)
  if (value.category.endsWith('-manga')) {
    required(/^Vol\.\d+$/.test(value.badge), at + '.badge', 'expected Vol. and a volume number')
  }
  if ('locales' in value)
    throw new Error(at + '.locales · edit translations in extras-locales.json')
  if ('localSource' in value) {
    required(
      typeof value.localSource === 'string' &&
        /^[\w.-]+\.(?:jpe?g|png|webp)$/i.test(value.localSource),
      at,
      'invalid local source image',
    )
    required(
      /^extras\/ig\/thumb\/[\w.-]+\.webp$/.test(value.thumb) &&
        /^extras\/ig\/large\/[\w.-]+\.webp$/.test(value.large),
      at,
      'generated image paths must use extras/ig/thumb and extras/ig/large',
    )
  }
  if (value.dateEnd) required(value.date <= value.dateEnd, at, 'end date precedes start date')
}

function translation(value, at) {
  fields(value, at, {
    source: string,
    slots: (v, p) =>
      rows(
        v,
        p,
        (slot, key) => fields(slot, key, { lang: id, label: string, text: string }),
        'lang',
      ),
  })
}
const tag = (value, at) => fields(value, at, { id, name: title, dimensionId: id, color: title })
const profile = (value, at) => fields(value, at, { cv: string, role: string, traits: string })
function story(value, at) {
  fields(value, at, {
    id,
    title,
    description: string,
    tags: strings,
    'published?': bool,
    blocks: (v, p) =>
      rows(
        v,
        p,
        (block, key) => {
          object(block, key)
          oneOf(['note', 'image'], block.type, key + '.type')
          fields(block, key, block.type === 'note' ? { text: string } : { itemId: id })
        },
        'id',
      ),
  })
}

function validatePublic(value, at) {
  fields(value, at, {
    version: (v, p) => oneOf([2], v, p),
    tags: (v, p) => rows(v, p, tag, 'id'),
    dimensions: (v, p) =>
      rows(v, p, (row, key) => fields(row, key, { name: title, order: number }), 'id'),
    storylines: (v, p) => rows(v, p, story, 'id'),
    excludedIds: ids,
    collections: (v, p) =>
      rows(v, p, (row, key) => fields(row, key, { name: title, itemIds: ids }), 'id'),
    characters: (v, p) =>
      rows(
        v,
        p,
        (row, key) =>
          fields(row, key, {
            'profile?': profile,
            'coverItemId?': id,
            'avatarItemId?': id,
            'coverCrop?': (crop, path) =>
              fields(crop, path, { x: number, y: number, zoom: number }),
          }),
        'id',
      ),
    items: (v, p) =>
      entries(v, p, (row, key, itemId) => {
        id(itemId, key)
        fields(row, key, {
          tags: ids,
          'date?': dateOverride,
          'translation?': translation,
          'reviewed?': bool,
          'excluded?': bool,
        })
        for (const name of ['xiaohongshu', 'wechat'])
          if (row[name]) href(row[name], key + '.' + name)
      }),
  })
}
function validateOverlay(value, at) {
  fields(value, at, {
    version: (v, p) => oneOf([1], v, p),
    characters: (v, p) => entries(v, p, profile),
    tags: (v, p) => rows(v, p, tag, 'id'),
    storylines: (v, p) => rows(v, p, story, 'id'),
    dateFixes: (v, p) => entries(v, p, dateOverride),
    itemTags: (v, p) => entries(v, p, ids),
    translations: (v, p) => entries(v, p, translation),
  })
}
function validateRelationships(value, at) {
  const color = (v, p) =>
    required(
      typeof v === 'string' && /^(?:#[\da-f]{3,8}|rgba?\([\d.,%\s]+\))$/i.test(v),
      p,
      'invalid color',
    )
  fields(value, at, {
    factions: (v, p) =>
      rows(
        v,
        p,
        (row, key) =>
          fields(row, key, {
            name: localized,
            color,
            softBg: color,
            zone: (z, k) => fields(z, k, { x: number, y: number, w: number, h: number }),
          }),
        'id',
      ),
    nodes: (v, p) =>
      rows(
        v,
        p,
        (row, key) =>
          fields(row, key, {
            faction: id,
            'otherFaction?': id,
            'household?': localized,
            x: number,
            y: number,
          }),
        'id',
      ),
    kinds: (v, p) => entries(v, p, (row, key) => fields(row, key, { label: localized, color })),
    edges: (v, p) =>
      rows(
        v,
        p,
        (row, key) =>
          fields(row, key, {
            from: id,
            to: id,
            kind: id,
            label: localized,
            detail: localized,
            'curve?': number,
            'directed?': bool,
          }),
        'id',
      ),
  })
  const factions = new Set(value.factions.map((row) => row.id))
  const nodes = new Set(value.nodes.map((row) => row.id))
  for (const node of value.nodes)
    required(
      factions.has(node.faction) && (!node.otherFaction || factions.has(node.otherFaction)),
      node.id,
      'unknown faction',
    )
  for (const edge of value.edges) {
    required(
      nodes.has(edge.from) && nodes.has(edge.to) && edge.from !== edge.to,
      edge.id,
      'invalid character endpoints',
    )
    required(Object.hasOwn(value.kinds, edge.kind), edge.id, 'unknown relationship type')
  }
}

// Interface fields referenced by components must keep their shape. Edited
// wording may reorder placeholders. Every substitution still needs its input.
function sameInterface(value, previous, at) {
  if (Array.isArray(previous)) {
    list(value, at)
    return
  }
  if (previous !== null && typeof previous === 'object') {
    object(value, at)
    for (const key of Object.keys(value))
      required(Object.hasOwn(previous, key), at + '.' + key, 'unknown interface field')
    for (const [key, original] of Object.entries(previous))
      sameInterface(value[key], original, at + '.' + key)
    return
  }
  if (typeof previous === 'string') {
    string(value, at)
    const slots = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort().join()
    required(
      slots(value) === slots(previous),
      at,
      'preserve the interpolation placeholders ' + slots(previous),
    )
  }
}
function validateSite(value, at, previous) {
  fields(value.settings, at + '.settings', {
    ownerName: title,
    githubHandle: title,
    githubProfile: href,
    githubRepository: href,
    licenseUrl: href,
    originalRepository: href,
    namoriInstagram: href,
    contactEmail: (v, p) =>
      required(
        typeof v === 'string' && /^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/.test(v),
        p,
        'invalid email address',
      ),
  })
  for (const locale of locales) {
    const copy = value[locale],
      key = at + '.' + locale
    object(copy, key)
    for (const section of [
      'home',
      'about',
      'shell',
      'common',
      'characters',
      'browse',
      'detail',
      'storylines',
      'stats',
      'lib',
      'extras',
      'relations',
    ]) {
      entries(copy[section], key + '.' + section, function checkText(item, path) {
        if (typeof item !== 'string') entries(item, path, checkText)
      })
    }
    const siteLink = (v, p) => {
      string(v, p)
      const resolved = v.replace(/\{(\w+)\}/g, (_, key) => {
        required(Object.hasOwn(value.settings, key), p, 'unknown settings field ' + key)
        return value.settings[key]
      })
      href(resolved, p, true)
    }
    fields(copy.site, key + '.site', {
      contacts: (v, p) =>
        rows(
          v,
          p,
          (row, k) =>
            fields(row, k, {
              id,
              icon: title,
              label: title,
              desc: string,
              href: siteLink,
              'external?': bool,
            }),
          'id',
        ),
      positioning: (v, p) =>
        fields(v, p, {
          sectionTitle: title,
          cards: (arr, k) =>
            rows(
              arr,
              k,
              (row, z) =>
                fields(row, z, {
                  icon: title,
                  badge: string,
                  title,
                  body: string,
                  'linkHref?': siteLink,
                  'linkLabel?': string,
                }),
              'id',
            ),
        }),
      footer: (v, p) =>
        rows(v, p, (row, k) => fields(row, k, { label: title, href: siteLink, 'external?': bool })),
      attribution: (v, p) => fields(v, p, { prefix: string, namoriLabel: title, suffix: string }),
    })
    if (previous) sameInterface(copy, previous[locale], key)
  }
}

const validators = {
  'data/extras.json': (v, p) =>
    fields(v, p, { items: (list, key) => rows(list, key, artwork, 'id') }),
  'data/extras-locales.json': (v, p) =>
    entries(v, p, (langs, key) =>
      entries(langs, key, (row, k, lang) => {
        oneOf(['ja', 'en'], lang, k)
        entries(row, k, (text, t, field) => {
          oneOf(
            ['title', 'subtitle', 'description', 'sourceLabel', 'badge', 'authorNote'],
            field,
            t,
          )
          string(text, t)
        })
      }),
    ),
  'data/character-locales.json': (v, p) =>
    entries(v, p, (row, key) => {
      for (const field of ['name', 'cv', 'role', 'traits'])
        fields(row[field], key + '.' + field, { ja: title, en: title })
    }),
  'data/tag-locales.json': (v, p) =>
    entries(v, p, (row, key) => {
      strings(row, key)
      required(row.length === 2, key, 'expected Japanese and English names')
    }),
  'data/storyline-locales.json': (v, p) =>
    entries(v, p, (langs, key) =>
      fields(
        langs,
        key,
        Object.fromEntries(
          ['ja', 'en'].map((lang) => [
            lang,
            (row, k) =>
              fields(row, k, {
                title,
                description: string,
                tags: strings,
                blocks: (blocks, z) => entries(blocks, z, string),
              }),
          ]),
        ),
      ),
    ),
  'data/post-meta.json': (v, p) =>
    fields(v, p, {
      files: (files, key) =>
        entries(files, key, (row, k, file) => {
          required(!/[\\/]/.test(file) && file !== '..', k, 'invalid filename')
          fields(row, k, { shortcode: id, caption: string, permalink: href })
        }),
    }),
  'data/relationships.json': validateRelationships,
  'data/public.json': validatePublic,
  'data/overlay.json': validateOverlay,
  'data/site-copy.json': validateSite,
}

export function validateContentDocument(path, value, previous) {
  required(EDITABLE_PATHS.includes(path), path, 'document is not editable')
  object(value, path)
  rejectUnsafeKeys(value, path)
  validators[path](value, path, previous)
}

// A per-volume translation can override a single generated manga field.
export function validateArtworkTranslations(manifest, translations) {
  for (const item of manifest.items) {
    if (item.category.endsWith('-manga')) continue
    for (const locale of ['ja', 'en']) {
      const entry = translations[item.id]?.[locale]
      const at = 'data/extras-locales.json.' + item.id + '.' + locale
      fields(entry, at, { title, description: title, sourceLabel: title, badge: title })
      if (item.authorNote && locale === 'en') title(entry.authorNote, at + '.authorNote')
    }
  }
}
