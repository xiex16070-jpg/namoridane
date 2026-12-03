import type { DiaryItem, EffectiveDate } from '../types'
import { getLocale, localeTag, translate } from '../i18n/core'
import type { Route } from './router'
import { SITE_CONFIG } from '../site-config'
import { adminDescription, adminLabel } from './admin-route'

export const SITE_URL = 'https://xiex16070-jpg.github.io/namoridane/'
export const OG_COVER = `${SITE_URL}og-cover.jpg`

function ensureMeta(kind: 'name' | 'property', key: string): HTMLMetaElement {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${kind}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(kind, key)
    document.head.appendChild(element)
  }
  return element
}

function setMeta(kind: 'name' | 'property', key: string, value: string): void {
  ensureMeta(kind, key).setAttribute('content', value)
}

function setCanonical(url: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = url
}

function setItemJsonLd(payload: unknown | null): void {
  const id = 'page-seo-jsonld'
  const existing = document.getElementById(id)
  if (!payload) {
    existing?.remove()
    return
  }
  const script = (existing as HTMLScriptElement | null) ?? document.createElement('script')
  script.id = id
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(payload)
  if (!existing) document.head.appendChild(script)
}

interface PageMetadata {
  title: string
  description: string
  url: string
  type: 'website' | 'article'
  image: string
  imageAlt: string
  width: number
  height: number
}

function applyMetadata(meta: PageMetadata): void {
  document.title = meta.title
  setMeta('name', 'description', meta.description)
  setMeta('property', 'og:site_name', translate('shell.siteTitle'))
  setMeta('property', 'og:locale', localeTag().replace('-', '_'))
  setMeta('property', 'og:type', meta.type)
  setMeta('property', 'og:title', meta.title)
  setMeta('property', 'og:description', meta.description)
  setMeta('property', 'og:url', meta.url)
  setMeta('property', 'og:image', meta.image)
  setMeta('property', 'og:image:type', 'image/jpeg')
  setMeta('property', 'og:image:width', String(meta.width))
  setMeta('property', 'og:image:height', String(meta.height))
  setMeta('property', 'og:image:alt', meta.imageAlt)
  setMeta('name', 'twitter:title', meta.title)
  setMeta('name', 'twitter:description', meta.description)
  setMeta('name', 'twitter:image', meta.image)
  setMeta('name', 'twitter:image:alt', meta.imageAlt)
  setCanonical(meta.url)
}

export function applyRouteSeo(route: Route, story?: { title: string; description?: string }): void {
  const routeKey = route.name === 'storyline' ? 'storylines' : route.name === 'collection' ? 'collections' : route.name
  const site = translate('shell.siteTitle')
  const title = routeKey === 'admin' ? adminLabel[getLocale()] : story?.title || (routeKey === 'item' ? translate('detail.missing.title') : translate(`shell.page.${routeKey}.title`))
  const descriptionKey = routeKey === 'review' || routeKey === 'diary-review' || routeKey === 'character-tagging' || routeKey === 'data' || routeKey === 'admin'
    ? 'home' : routeKey
  applyMetadata({
    title: route.name === 'home' ? translate('lib.seo.homeTitle') : `${title} · ${site}`,
    description: routeKey === 'admin' ? adminDescription[getLocale()] : story?.description || translate(`lib.seo.routes.${descriptionKey}`, SITE_CONFIG),
    url: route.name === 'home' ? SITE_URL
      : `${SITE_URL}${route.name}/${route.param ? encodeURIComponent(route.param) + '/' : ''}`,
    type: 'website',
    image: OG_COVER,
    imageAlt: translate('lib.seo.coverAlt'),
    width: 1200,
    height: 630,
  })
  setItemJsonLd(null)
}

export function applyItemSeo(item: DiaryItem, date: EffectiveDate, tagNames: string[]): void {
  const url = `${SITE_URL}item/${encodeURIComponent(item.id)}/`
  const image = `${SITE_URL}${item.original}`
  const iso = date.iso || item.publishedAt
  const site = translate('shell.siteName')
  const title = iso
    ? translate('lib.seo.itemTitle', { date: iso, site })
    : translate('lib.seo.itemTitleNoDate', { site })
  const intro = iso ? translate('lib.seo.itemIntroDated', { date: iso }) : translate('lib.seo.itemIntro')
  const locale = getLocale()
  const tagList = tagNames.slice(0, 4).join(locale === 'en' ? ', ' : '、')
  const details = tagList ? translate('lib.seo.itemTags', { tags: tagList }) : ''
  const description = [intro, details, translate('lib.seo.itemMore')].filter(Boolean).join(locale === 'en' ? ' ' : '')
  const imageAlt = iso ? translate('lib.seo.itemAltDated', { date: iso }) : translate('lib.seo.itemAlt')

  applyMetadata({ title, description, url, type: 'article', image, imageAlt, width: item.w, height: item.h })
  setItemJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ImageObject',
        '@id': `${url}#image`,
        url,
        contentUrl: image,
        thumbnailUrl: `${SITE_URL}${item.thumb}`,
        name: title,
        caption: description,
        datePublished: item.publishedAt || undefined,
        creator: { '@type': 'Person', name: 'Namori', sameAs: 'https://www.instagram.com/namoridane' },
        isPartOf: { '@id': `${SITE_URL}#website` },
        width: item.w,
        height: item.h,
        encodingFormat: 'image/jpeg',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: site, item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: title, item: url },
        ],
      },
    ],
  })
}
