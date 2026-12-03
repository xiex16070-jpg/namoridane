/**
 * 公开构建的后处理：为每张作品和主要页面生成独立的静态 HTML。
 *
 * GitHub Pages 没有服务端 rewrite，深链直接打开或刷新需要真实文件；
 * 同时把 title / description / canonical / OG / JSON-LD 写进 HTML，
 * 让不执行 JavaScript 的抓取器也能读到每张作品的信息。
 */
import fs from 'node:fs'
import { siteDeployment } from './lib/site-deployment.mjs'
import { firstEdition } from './lib/first-edition.mjs'
import { translationPart } from '../src/lib/translation-part.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const deployment = siteDeployment()
const DIST = path.join(ROOT, deployment.outDir)
const SITE_URL = deployment.siteUrl
const COVER = `${SITE_URL}og-cover.jpg`

const messages = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'site-copy.json'), 'utf8'))
const { zh: copy, settings } = messages
const ROUTES = ['gallery', 'calendar', 'datefind', 'reader', 'search', 'characters', 'relations', 'extras', 'stats', 'storylines', 'about'].map((dir) => ({
  dir,
  title: copy.shell.page[dir].title + ' · ' + copy.shell.siteTitle,
  description: copy.lib.seo.routes[dir].replaceAll('{ownerName}', () => settings.ownerName),
}))

const META_RE = (kind, key) => new RegExp(`<meta\\s+${kind}="${escapeRegExp(key)}"[\\s\\S]*?/>`, 'i')

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeXml(value) {
  return escapeHtml(value).replace(/'/g, '&apos;')
}

function replaceMeta(html, kind, key, value) {
  const tag = `<meta ${kind}="${key}" content="${escapeHtml(value)}" />`
  const re = META_RE(kind, key)
  if (re.test(html)) return html.replace(re, () => tag)
  return html.replace('</head>', () => `    ${tag}\n  </head>`)
}

function replaceHead(html, { title, description, url, image, imageAlt, imageWidth, imageHeight, type }) {
  let next = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
  next = replaceMeta(next, 'name', 'description', description)
  next = replaceMeta(next, 'property', 'og:site_name', copy.shell.siteTitle)
  next = replaceMeta(next, 'property', 'og:type', type)
  next = replaceMeta(next, 'property', 'og:title', title)
  next = replaceMeta(next, 'property', 'og:description', description)
  next = replaceMeta(next, 'property', 'og:url', url)
  next = replaceMeta(next, 'property', 'og:image', image)
  next = replaceMeta(next, 'property', 'og:image:width', String(imageWidth))
  next = replaceMeta(next, 'property', 'og:image:height', String(imageHeight))
  next = replaceMeta(next, 'property', 'og:image:alt', imageAlt)
  next = replaceMeta(next, 'name', 'twitter:title', title)
  next = replaceMeta(next, 'name', 'twitter:description', description)
  next = replaceMeta(next, 'name', 'twitter:image', image)
  next = replaceMeta(next, 'name', 'twitter:image:alt', imageAlt)
  next = next.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/i,
    () => `<link rel="canonical" href="${escapeHtml(url)}" />`,
  )
  return next
}

function replaceNoscript(html, content) {
  const re = /<noscript>[\s\S]*?<\/noscript>/i
  if (re.test(html)) return html.replace(re, () => `<noscript>${content}</noscript>`)
  return html.replace('<div id="root"></div>', () => `<div id="root"></div>\n    <noscript>${content}</noscript>`)
}

function jsonLd(payload) {
  return JSON.stringify(payload).replace(/</g, '\\u003c')
}

function updateSiteSchema(html) {
  return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_, text) => {
    const schema = JSON.parse(text)
    const updates = {
      website: { name: copy.shell.siteTitle, description: copy.lib.seo.routes.home },
      publisher: { name: settings.ownerName, url: settings.githubProfile, sameAs: [settings.githubRepository] },
      namori: { sameAs: [settings.namoriInstagram] },
      webpage: { name: copy.lib.seo.homeTitle, description: copy.lib.seo.routes.home },
      cover: { caption: copy.lib.seo.coverAlt },
    }
    for (const entity of schema['@graph']) {
      const id = entity['@id']?.split('#')[1]
      if (Object.hasOwn(updates, id)) Object.assign(entity, updates[id])
    }
    return `<script type="application/ld+json">${jsonLd(schema)}</script>`
  })
}

function insertJsonLd(html, payload) {
  const script = `<script type="application/ld+json" id="page-seo-jsonld">${jsonLd(payload)}</script>`
  return html.replace('</head>', () => `    ${script}\n  </head>`)
}

function normalizeDate(annotation, item) {
  if (annotation?.date?.confirmed) {
    const { year, month, day } = annotation.date
    return {
      iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      label: `${year} 年 ${month} 月 ${day} 日`,
    }
  }
  if (item.publishedAt) {
    const [year, month, day] = item.publishedAt.split('-')
    return { iso: item.publishedAt, label: `${year} 年 ${month} 月 ${day} 日发布` }
  }
  return { iso: '', label: '日期待定' }
}

function captionSnippet(caption) {
  if (!caption) return ''
  const text = String(caption).replace(/\s+/g, ' ').trim()
  return text.length > 110 ? `${text.slice(0, 110)}…` : text
}

function writeFile(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

function preloadData(html, files) {
  const base = new URL(SITE_URL).pathname
  const tags = files.map((file) =>
    `<link rel="preload" as="fetch" crossorigin href="${base}data/${file}.json" />`,
  ).join('\n')
  return html.replace('</head>', () => `${tags}\n</head>`)
}

// Warm the actual Vite entry and its dependencies while the public data is
// downloading. Deep links to an artwork render both the gallery and the detail.
function preloadViews(html, manifest, names) {
  const files = new Set()
  const styles = new Set()
  const collect = (entry) => {
    if (!entry || entry.isEntry || files.has(entry.file)) return
    files.add(entry.file)
    for (const key of entry.imports ?? []) collect(manifest[key])
    for (const css of entry.css ?? []) styles.add(css)
  }
  for (const name of names) collect(manifest[`src/views/${name}View.tsx`])
  const base = new URL(SITE_URL).pathname
  const tags = [
    ...[...files].map((file) => `<link rel="modulepreload" crossorigin href="${base}${file}" />`),
    ...[...styles].map((file) => `<link rel="preload" as="style" href="${base}${file}" />`),
  ]
  return html.replace('</head>', () => `${tags.join('\n')}\n</head>`)
}

function routeData(name, id) {
  if (name === 'extras') return ['landing', 'extras']
  const part = translationPart(name, id)
  return ['index', 'catalogue', ...(part ? [`translations/${part}`] : [])]
}

function main() {
  const templatePath = path.join(DIST, 'index.html')
  const indexPath = path.join(DIST, 'data', 'index.json')
  if (!fs.existsSync(templatePath) || !fs.existsSync(indexPath)) {
    throw new Error('找不到 dist/index.html 或 dist/data/index.json，请先执行公开构建')
  }

  const template = replaceHead(updateSiteSchema(fs.readFileSync(templatePath, 'utf8')), {
    title: copy.lib.seo.homeTitle, description: copy.lib.seo.routes.home, url: SITE_URL,
    image: COVER, imageAlt: copy.lib.seo.coverAlt, imageWidth: 1200, imageHeight: 630, type: 'website',
  })
  const manifest = JSON.parse(fs.readFileSync(path.join(DIST, '.vite', 'manifest.json'), 'utf8'))
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'))
  const seedPath = path.join(DIST, 'data', 'userdata.seed.json')
  const seed = fs.existsSync(seedPath) ? JSON.parse(fs.readFileSync(seedPath, 'utf8')) : { items: {}, tags: [] }
  const tags = new Map((seed.tags ?? []).map((tag) => [tag.id, tag.name]))
  const annotations = seed.items ?? {}

  const items = Array.isArray(index.items) ? index.items : []
  const generatedAt = new Date().toISOString().slice(0, 10)
  const itemById = new Map(items.map((item) => [item.id, item]))
  const storyIndex = (seed.storylines ?? []).map((story) =>
    `<li><a href="${deployment.base}storyline/${encodeURIComponent(story.id)}/">${escapeHtml(story.title)}</a></li>`,
  ).join('')

  // GitHub Pages 深链直接打开时也能加载已发布的故事线。
  const storyRoutes = (seed.storylines ?? []).map((story) => {
    if (!/^[\w-]+$/.test(story.id)) throw new Error(`无法生成故事线路径：${story.id}`)
    return {
      dir: `storyline/${story.id}`,
      story,
      title: `${story.title} · ${copy.shell.siteTitle}`,
      description: story.description || `按顺序翻阅「${story.title}」中的绘日记。`,
    }
  })
  const routes = [...ROUTES, ...storyRoutes]
  for (const route of routes) {
    const url = `${SITE_URL}${route.dir}/`
    let page = replaceHead(template, {
      title: route.title,
      description: route.description,
      url,
      image: COVER,
      imageAlt: copy.lib.seo.coverAlt,
      imageWidth: 1200,
      imageHeight: 630,
      type: 'website',
    })
    let body = '<p>启用 JavaScript 可使用此栏目的交互功能。</p>'
    if (route.dir === 'storylines') body = `<ol>${storyIndex}</ol>`
    if (route.story) {
      body = route.story.blocks.map((block) => {
        if (block.type === 'note') return `<p>${escapeHtml(block.text)}</p>`
        const item = itemById.get(block.itemId)
        if (!item) return ''
        const { label } = normalizeDate(annotations[item.id], item)
        return `<figure><a href="${deployment.base}item/${encodeURIComponent(item.id)}/"><img loading="lazy" width="240" src="${deployment.base}${escapeHtml(item.thumb)}" alt="${escapeHtml(label)} 绘日记"></a><figcaption>${escapeHtml(label)}</figcaption></figure>`
      }).join('')
    }
    page = replaceNoscript(page, `<main class="print-edition"><h1>${escapeHtml(route.title)}</h1><p>${escapeHtml(route.description)}</p>${body}<a href="${deployment.base}">${escapeHtml(copy.shell.siteTitle)}</a></main>`)
    const name = route.dir.split('/')[0]
    const view = { storylines: 'Storyline', storyline: 'Storyline', datefind: 'DateFind' }[name]
      ?? name[0].toUpperCase() + name.slice(1)
    page = preloadViews(page, manifest, [view])
    writeFile(path.join(DIST, route.dir, 'index.html'), preloadData(page, routeData(name)))
  }

  // 每张作品的独立页面
  for (const item of items) {
    const url = `${SITE_URL}item/${encodeURIComponent(item.id)}/`
    const annotation = annotations[item.id]
    const date = normalizeDate(annotation, item)
    const tagNames = (annotation?.tags ?? []).flatMap((id) => (tags.has(id) ? [tags.get(id)] : []))
    const title = date.iso ? `Namori 绘日记 ${date.iso} · 水母绘日记` : 'Namori 绘日记 · 水母绘日记'
    const image = `${SITE_URL}${item.original}`
    const thumb = `${SITE_URL}${item.thumb}`
    const snippet = captionSnippet(item.caption)
    const description = `Namori 的手绘绘日记（${date.label}）。${
      tagNames.length ? `出场：${tagNames.slice(0, 4).join('、')}。` : ''
    }${snippet || '可查看大图、原文案与临摹拆解。'}`

    let page = replaceHead(template, {
      title,
      description,
      url,
      image,
      imageAlt: `Namori 水母绘日记 ${date.iso} 手绘插画`,
      imageWidth: item.w,
      imageHeight: item.h,
      type: 'article',
    })
    page = replaceNoscript(
      page,
      `<main class="print-edition"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>` +
        `<figure><a href="${deployment.base}${escapeHtml(item.original)}"><img src="${deployment.base}${escapeHtml(item.thumb)}" alt="${escapeHtml(`Namori 水母绘日记 ${date.iso} 手绘插画`)}" /></a></figure>` +
        `<p>收录于 <a href="${deployment.base}">${escapeHtml(copy.shell.siteTitle)}</a>` +
        (item.permalink ? ` · <a href="${escapeHtml(item.permalink)}">Instagram 原帖</a>` : '') +
        '</p></main>',
    )
    page = insertJsonLd(page, {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ImageObject',
          '@id': `${url}#image`,
          url,
          contentUrl: image,
          thumbnailUrl: thumb,
          name: title,
          caption: description,
          datePublished: item.publishedAt || undefined,
          creator: { '@type': 'Person', name: 'Namori', sameAs: settings.namoriInstagram },
          isPartOf: { '@id': `${SITE_URL}#website` },
          width: item.w,
          height: item.h,
          encodingFormat: 'image/jpeg',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: copy.shell.siteTitle, item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: title, item: url },
          ],
        },
      ],
    })
    page = preloadViews(page, manifest, ['Gallery', 'Detail'])
    writeFile(path.join(DIST, 'item', item.id, 'index.html'), preloadData(page, routeData('item', item.id)))
  }

  const adminPage = replaceHead(template, {
    title: '管理员入口 · Namori Diary', description: '维护者登录后可编辑档案和网站文案。',
    url: `${SITE_URL}admin/`, image: COVER, imageAlt: 'Namori Diary',
    imageWidth: 1200, imageHeight: 630, type: 'website',
  })
  writeFile(path.join(DIST, 'admin', 'index.html'), preloadData(adminPage, ['landing']))
  const home = replaceNoscript(template,
    `<main class="print-edition"><h1>${escapeHtml(copy.shell.siteTitle)}</h1><p>${escapeHtml(copy.home.hero.lead.replace('{count}', String(items.length)))}</p><h2>${escapeHtml(copy.shell.page.storylines.title)}</h2><ol>${storyIndex}</ol></main>`,
  )
  const landing = fs.readFileSync(path.join(DIST, 'data', 'landing.json'), 'utf8').replaceAll('<', '\\u003c')
  const monthRows = Array.from({ length: 12 }, (_, i) =>
    JSON.parse(fs.readFileSync(path.join(DIST, 'data', 'days', `${i + 1}.json`), 'utf8')))
  const homeTemplate = home.replace('</head>', () => `<script id="published-landing" type="application/json">${landing}</script>\n</head>`)
  writeFile(templatePath, firstEdition(homeTemplate, {
    dist: DIST, base: deployment.base, messages, landing: JSON.parse(landing), monthRows,
    stylesheet: manifest['index.html'].css[0],
  }))

  // sitemap：首页 + 主要页面 + 每张作品
  const urls = [
    `<url><loc>${SITE_URL}</loc><lastmod>${generatedAt}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority>` +
      `<image:image><image:loc>${COVER}</image:loc><image:title>Namori 水母绘日记插画集</image:title></image:image></url>`,
    ...routes.map(
      (route) =>
        `<url><loc>${SITE_URL}${route.dir}/</loc><lastmod>${generatedAt}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
    ),
    ...items.map((item) => {
      const annotation = annotations[item.id]
      const date = normalizeDate(annotation, item)
      const title = date.iso ? `Namori 绘日记 ${date.iso}` : 'Namori 绘日记'
      return (
        `<url><loc>${SITE_URL}item/${encodeURIComponent(item.id)}/</loc><lastmod>${generatedAt}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority>` +
        `<image:image><image:loc>${SITE_URL}${item.large}</image:loc>` +
        `<image:title>${escapeXml(title)}</image:title><image:caption>Namori 水母绘日记手绘插画</image:caption></image:image></url>`
      )
    }),
  ]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${urls.join('\n')}
</urlset>
`
  writeFile(path.join(DIST, 'sitemap.xml'), sitemap)
  writeFile(
    path.join(DIST, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`,
  )

  if (process.env.NAMORI_DEPLOY_TARGET === 'cloudflare') {
    const title = escapeHtml(copy.shell.siteTitle)
    writeFile(path.join(DIST, '404.html'), `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>404 · ${title}</title>
<style>body{margin:12vh auto;max-width:36rem;padding:0 1.5rem;font:1.1rem/1.75 system-ui,sans-serif;color:#342a37;background:#fffaf5}a{color:#834154}</style>
<main><h1>404</h1><p>找不到这个页面。<br><span lang="ja">ページが見つかりません。</span><br><span lang="en">Page not found.</span></p>
<p><a href="/">${title}</a></p></main></html>`)
  } else {
    // GitHub Pages 兼容旧链接，由客户端路由接管。
    writeFile(path.join(DIST, '404.html'), template)
  }

  console.log(`[pages] ${items.length} 个作品页、${ROUTES.length} 个栏目页、${storyRoutes.length} 条故事线、sitemap 与 404.html 已生成`)
}

main()
