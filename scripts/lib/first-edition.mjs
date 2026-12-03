/* global document, location, localStorage, requestAnimationFrame */
import fs from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'
import { dailyEdition, preferredLocale, unpackMonth } from '../../src/lib/first-edition.mjs'

const locales = ['zh', 'ja', 'en']
const escape = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const json = (data) => JSON.stringify(data).replaceAll('<', '\\u003c')

// Keep existing breakpoints, themes and source order. The complete stylesheet
// loads in parallel and takes over when the rest of the UI becomes available.
function criticalCss(source, markup) {
  const classes = new Set(['is-collapsed', 'open', ...Array.from(markup.matchAll(/class="([^"]+)"/g), (m) => m[1]).join(' ').split(/\s+/)])
  const sheet = postcss.parse(source)
  sheet.walkAtRules((rule) => { if (!['media', 'supports', 'layer'].includes(rule.name)) rule.remove() })
  sheet.walkRules((rule) => {
    const matching = rule.selectors.filter((selector) => {
      const tokens = Array.from(selector.matchAll(/\.([\w-]+)/g), (m) => m[1])
      return tokens.length ? tokens.every((value) => classes.has(value))
        : /^(?:\*|:root|html|body|a(?:\b|:)|button(?:\b|:)|img(?:\b|:)|\[data-theme)/.test(selector)
    })
    if (!matching.length) rule.remove()
    else rule.selectors = matching
  })
  sheet.walkAtRules((rule) => { if (!rule.nodes?.length) rule.remove() })
  return sheet.toString()
}

function selectEdition(base, getLocale) {
  let saved, collapsed
  try {
    saved = localStorage.getItem('namori.locale')
    collapsed = localStorage.getItem('namori.sidebar.collapsed') === '1'
  } catch { /* Browser defaults also work without storage. */ }
  const lang = getLocale(saved, [...(navigator.languages || []), navigator.language])
  const page = document.documentElement
  page.lang = { zh: 'zh-CN', ja: 'ja-JP', en: 'en-US' }[lang]
  if (collapsed) page.dataset.editionCollapsed = '1'
  const homePath = location.pathname === base || location.pathname === base + 'index.html'
  if (!homePath || (location.hash.startsWith('#/') && !/^#\/?(?:\?.*)?$/.test(location.hash))) {
    page.dataset.editionDeep = '1'
  }
}

function illustrateEdition(base, getMonth, choose, copy) {
  const edition = document.getElementById('first-edition')
  if (document.documentElement.dataset.editionDeep) return
  if (document.documentElement.dataset.editionCollapsed) edition.classList.add('is-collapsed')
  const today = new Date()
  const month = JSON.parse(document.getElementById('published-days-' + (today.getMonth() + 1)).textContent)
  const latest = JSON.parse(document.getElementById('published-landing').textContent).latest
  const { matches, daily } = choose(getMonth(month), today, latest)
  if (!daily) return
  const lang = document.documentElement.lang.slice(0, 2)
  const text = copy[lang]
  const art = edition.querySelector('.edition-art')
  const image = art.querySelector('img')
  const time = edition.querySelector('time')
  function show(pick) {
    time.dateTime = pick.iso
    const divider = document.createElement('i')
    divider.textContent = '/'
    time.querySelector('span').replaceChildren(pick.iso.slice(5, 7), divider, pick.iso.slice(8))
    time.querySelector('small').textContent = pick.iso.slice(0, 4)
    edition.querySelector('.edition-posted').textContent = text.posted.replace('{date}', pick.publishedAt)
    art.href = base + 'item/' + encodeURIComponent(pick.id) + '/'
    image.alt = text.alt.replace('{date}', pick.iso)
    image.srcset = pick.thumb.startsWith('images/thumb/')
      ? base + pick.thumb + ' 480w, ' + base + pick.thumb.replace('images/thumb/', 'images/large/') + ' 1400w' : ''
    image.src = base + pick.thumb
  }
  show(daily)
  let selected = daily
  let pool = matches
  edition.querySelector('.edition-shuffle').addEventListener('click', () => {
    if (pool.length <= 1) {
      pool = Array.from(document.querySelectorAll('script[id^="published-days-"]'))
        .flatMap((script) => getMonth(JSON.parse(script.textContent)))
    }
    const others = pool.filter((item) => item.id !== selected.id)
    if (!others.length) return
    selected = others[Math.floor(Math.random() * others.length)]
    edition.dataset.chosenPick = JSON.stringify(selected)
    show(selected)
  })
}

// Let the browser deliver the already usable edition before executing the main
// module. The preload scanner is free to download CSS and JS in parallel.
function startInteractiveEdition(entry) {
  let started = false
  function start() {
    if (started) return
    started = true
    document.removeEventListener('visibilitychange', start)
    document.getElementById('edition-style').rel = 'stylesheet'
    import(entry).catch(() => { /* The published edition remains readable if the module is unavailable. */ })
  }
  if (document.hidden || document.documentElement.dataset.editionDeep) start()
  else {
    document.addEventListener('visibilitychange', start, { once: true })
    requestAnimationFrame(() => requestAnimationFrame(start))
  }
}

export function firstEdition(html, { dist, base, messages, landing, monthRows, stylesheet }) {
  const translated = (render) => locales.map((l) => `<span data-first-lang="${l}" lang="${l}">${render(messages[l], l)}</span>`).join('')
  const text = (get) => translated((c) => escape(get(c)))
  const href = (route) => base + (route ? route + '/' : '')
  const brand = `<a class="brand-home" href="${base}"><div class="brand-mark"><img width="42" height="42" src="${base}namori_icon.webp" alt=""></div><div class="brand-text"><div class="brand-title">${text((c) => c.shell.siteName)}</div><div class="brand-sub">${text((c) => c.shell.brandSub)}</div></div></a>`
  const nav = ['calendar', 'gallery', 'storylines', 'extras'].map((route) => `<a class="nav-item" href="${href(route)}">${text((c) => c.shell.page[route].title)}</a>`).join('')
  const icon = (size, body) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${body}</svg>`
  const book = icon(17, '<path d="M12 6.5C10 5 8 4.5 5 4.5v13c3 0 5 .5 7 2 2-1.5 4-2 7-2v-13c-3 0-5 .5-7 2Zm0 0v13"/>')
  const calendar = icon(16, '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M8 3v4m8-4v4"/>')
  const arrow = icon(15, '<path d="m9 5 7 7-7 7"/>')
  const introductions = locales.map((l) => {
    const { hero } = messages[l].home
    const lines = l === 'en' ? null : hero.title.match(/^(.{1,8}?[、，])(.{1,9})$/u)
    const title = lines ? `<span class="edition-title-line">${escape(lines[1])}</span>${escape(lines[2])}` : escape(hero.title)
    return `<div class="edition-intro" lang="${l}" data-first-lang="${l}"><div class="edition-masthead">${escape(hero.eyebrow)}</div><h1>${title}</h1><p>${escape(hero.lead.replace('{count}', landing.count.toLocaleString(l)))}</p><div class="edition-actions"><a class="edition-read" href="${href('reader')}">${book}${escape(hero.startReading)}${arrow}</a><a class="edition-calendar" href="${href('calendar')}">${calendar}${escape(hero.openCalendar)}</a></div></div>`
  }).join('')
  const links = [
    ['storylines', 'edition-story-art', ['images/thumb/ChMUuN8vvpf.webp'], (c) => c.shell.nav.storylines],
    ['extras', 'edition-extras-art', ['extras/official/atre-spring-2021-rough-club-thumb.webp'], (c) => c.shell.page.extras.title],
    ['characters', 'edition-portrait-art', ['char_akaza_akari', 'char_toshinou_kyouko', 'char_funami_yui'].map((id) => `characters/${id}.webp`), (c) => c.home.quick.characters.title],
  ].map(([route, style, images, label]) => `<a class="edition-entry" href="${href(route)}"><span class="edition-entry-art ${style}" aria-hidden="true">${images.map((src) => `<img loading="lazy" alt="" src="${base}${src}">`).join('')}</span><span class="edition-entry-name">${text(label)}</span><span class="edition-entry-arrow" aria-hidden="true">›</span></a>`).join('')
  const manualLanguage = `<noscript><div class="first-language" role="group" aria-label="Language">${[['zh', '中文'], ['ja', '日本語'], ['en', 'English']].map(([lang, label]) =>
    `<label lang="${lang}"><input type="radio" id="first-language-${lang}" name="edition-language"${lang === 'zh' ? ' checked' : ''}>${label}</label>`,
  ).join('')}</div></noscript>`
  const masthead = `<div id="first-edition" class="app-shell"><aside class="sidebar"><div class="brand">${brand}</div><nav class="nav-group">${nav}</nav></aside><div class="main"><header class="topbar"><a class="crumb" href="${base}">${text((c) => c.shell.siteName)}</a>${manualLanguage}</header><main class="content"><div class="home edition-home"><section class="edition-cover">${introductions}
<div class="edition-desk"><div class="edition-date"><span>${text((c) => c.home.daily.label)}</span><time><span></span><small></small></time><div class="edition-posted"></div></div>
<a class="edition-art"><img width="480" height="600" sizes="(max-width: 480px) 54vw, (max-width: 850px) 245px, 300px" decoding="async" fetchpriority="high" alt=""></a><button type="button" class="edition-shuffle">${icon(15, '<path d="M3 6h3q2 0 4 3l4 6q2 3 4 3h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m3-6q2-3 5-3h3m-3-3 3 3-3 3"/>')}${text((c) => c.home.daily.shuffle)}</button></div></section>
<section class="edition-index"><div class="edition-section-heading"><h2>${text((c) => c.home.quick.title)}</h2><a href="${href('gallery')}">${text((c) => c.home.hero.openGallery)} ›</a></div><div class="edition-links">${links}</div></section></div></main></div></div>`
  const css = criticalCss(fs.readFileSync(path.join(dist, stylesheet), 'utf8'), masthead)
  const controls = `[data-first-lang]{display:none!important}html:lang(zh) [data-first-lang="zh"],html:lang(ja) [data-first-lang="ja"],html:lang(en) [data-first-lang="en"]{display:revert!important}html:lang(zh) .edition-intro[data-first-lang="zh"],html:lang(ja) .edition-intro[data-first-lang="ja"],html:lang(en) .edition-intro[data-first-lang="en"]{display:flex!important}[data-edition-deep] #first-edition{display:none}#first-edition .topbar{min-height:61px}@media(max-width:1320px){#first-edition .topbar{min-height:57px}}#first-edition .crumb{color:inherit;text-decoration:none}#first-edition .edition-art img{animation:none}`
  const manualCss = locales.map((locale) => {
    const selected = `html:has(#first-language-${locale}:checked) #first-edition`
    return `${selected} [data-first-lang]{display:none!important}${selected} [data-first-lang="${locale}"]{display:revert!important}${selected} .edition-intro[data-first-lang="${locale}"]{display:flex!important}`
  }).join('')
  const dayScripts = monthRows.map((rows, i) => {
    const packed = rows.map(({ id, iso, publishedAt, thumb }) =>
      thumb === `images/thumb/${id}.webp` ? [id, iso, publishedAt] : [id, iso, publishedAt, thumb])
    return `<script type="application/json" id="published-days-${i + 1}">${json(packed)}</script>`
  }).join('')
  const captions = Object.fromEntries(locales.map((l) => [l, { alt: messages[l].home.daily.imageAlt, posted: messages[l].common.publishedOn }]))
  const setup = `<script>(${selectEdition})(${json(base)},${preferredLocale})</script>`
  const desk = `<script>(${illustrateEdition})(${json(base)},${unpackMonth},${dailyEdition},${json(captions)})</script>`
  const entry = html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/)
  if (!entry) throw new Error('Public entry module missing in homepage template')
  const start = `<script>(${startInteractiveEdition})(${json(entry[1])})</script>`
  return html
    .replace(entry[0], () => `<link rel="modulepreload" crossorigin href="${entry[1]}">`)
    .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, url) => `<style>${css}${controls}</style>${setup}<link id="edition-style" rel="preload" as="style" href="${url}" onerror="this.dataset.unavailable='1'"><noscript><link rel="stylesheet" href="${url}"><style>#first-edition .edition-desk{display:none}#first-edition .edition-cover{grid-template-columns:1fr}.first-language{display:flex;flex-wrap:wrap;gap:10px;margin-inline-start:auto}.first-language label{cursor:pointer}${manualCss}</style></noscript>`)
    .replace('<div id="root"></div>', () => `${masthead}<div id="root"></div>${dayScripts}${desk}${start}`)
}
