import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { useI18n } from '../i18n'
import { useAdminAuth } from '../state/adminAuth'
import siteCopy from '../../data/site-copy.json'
import { interpolate, type Locale } from '../i18n/core'
import { Icon } from '../components/Icon'
import { SmartImage } from '../components/SmartImage'
import { Modal } from '../components/Modal'
import { navigate, type Route } from '../lib/router'
import './extras.css'

const BASE = import.meta.env.BASE_URL
const PAGE_SIZE = 16

export type ExtraCategory =
  | 'yuruyuri-manga'
  | 'oomuroke-manga'
  | 'art-book'
  | 'anime-visual'
  | 'celebration'
  | 'collab-event'
  | 'sketch-making'

export interface ExtraArtwork {
  id: string
  category: ExtraCategory
  title: string
  subtitle?: string
  date: string
  dateEnd?: string
  series: string
  thumb: string
  large: string
  description: string
  authorNote?: string
  authorNoteZh?: string
  copyright?: string
  dateType?: 'publication' | 'post' | 'announcement' | 'exhibition' | 'release'
  locales?: Partial<
    Record<
      'en' | 'ja',
      {
        title?: string
        subtitle?: string
        description?: string
        badge?: string
        sourceLabel?: string
        authorNote?: string
      }
    >
  >
  artCredit?: 'anime-promotion' | 'namori'
  sourceLabel: string
  sourceUrl: string
  imageSourceUrl?: string
  additionalSources?: { url: string; label: Record<Locale, string> }[]
  badge?: string
  isbn?: string
}

interface ExtrasManifest {
  updatedAt: string
  items: ExtraArtwork[]
}

const CATEGORY_ORDER: ('all' | ExtraCategory)[] = [
  'all',
  'yuruyuri-manga',
  'oomuroke-manga',
  'art-book',
  'anime-visual',
  'celebration',
  'collab-event',
  'sketch-making',
]

const coverDates = Object.fromEntries(
  ['ja', 'en'].map((lang) => [
    lang,
    new Intl.DateTimeFormat(lang, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  ]),
)

function localizeArtwork(item: ExtraArtwork, locale: Locale) {
  const source = [item.title, item.subtitle, item.series, item.badge, item.isbn]
    .filter(Boolean)
    .join(' ')
  if (locale === 'zh') return { ...item, source, translation: item.authorNoteZh }
  const ui = siteCopy[locale].extras
  const labels: Record<string, string> = ui.series
  const series = Object.prototype.hasOwnProperty.call(labels, item.series) ? labels[item.series] : item.series
  const copy = item.locales?.[locale]
  if (item.category === 'yuruyuri-manga' || item.category === 'oomuroke-manga') {
    const volume = Number(item.badge?.match(/\d+/)?.[0])
    const [year, month, day] = item.date.split('-').map(Number)
    const date = coverDates[locale].format(Date.UTC(year, month - 1, day))
    return {
      ...item,
      series,
      source,
      translation: locale === 'en' ? copy?.authorNote : undefined,
      title: copy?.title?.trim() || interpolate(ui.mangaCover.title, { series, volume }),
      subtitle: copy?.subtitle?.trim() || ui.mangaCover.subtitle,
      description: copy?.description?.trim() || interpolate(ui.mangaCover.description, { volume, date }),
      sourceLabel: copy?.sourceLabel?.trim() || ui.mangaCover.sourceLabel,
      badge: copy?.badge?.trim() || item.badge,
    }
  }
  return {
    ...item,
    ...copy,
    series,
    source,
    authorNote: item.authorNote,
    translation: locale === 'en' ? copy?.authorNote : undefined,
  }
}

export function ExtrasView({ route }: { route: Route }) {
  const { locale } = useI18n()
  const { isAuthenticated: adminSignedIn, liveExtras } = useAdminAuth()
  const [items, setItems] = useState<ExtraArtwork[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [category, setCategory] = useState<'all' | ExtraCategory>('all')
  const [query, setQuery] = useState('')
  const activeId = route.query.get('work')
  const openedFromGrid = useRef(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [direction, setDirection] = useState<-1 | 0 | 1>(0)
  const gesture = useRef<{ x: number; y: number } | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const sourceItems = liveExtras?.items ?? items
  const artworks = useMemo(
    () => sourceItems.map((item) => localizeArtwork(item, locale)),
    [sourceItems, locale],
  )

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    fetch(`${BASE}data/extras.json`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status))
        return r.json()
      })
      .then((json: ExtrasManifest) => {
        if (!Array.isArray(json?.items)) throw new Error('Invalid artwork manifest')
        if (controller.signal.aborted) return
        setItems(json.items)
        setStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })
    return () => controller.abort()
  }, [attempt])

  const ui = siteCopy[locale].extras

  const dateLabel = (item: ExtraArtwork) => {
    if (item.dateEnd && item.dateType === 'exhibition') {
      const label = ui.dates.exhibitionDates
      return `${label} · ${item.date} – ${item.dateEnd}`
    }
    return item.dateType ? `${ui.dates[item.dateType]} · ${item.date}` : item.date
  }

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: sourceItems.length }
    for (const item of sourceItems) map[item.category] = (map[item.category] ?? 0) + 1
    return map
  }, [sourceItems])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return artworks.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      return (
        item.source.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.authorNote ?? '').toLowerCase().includes(q) ||
        (item.translation ?? '').toLowerCase().includes(q) ||
        item.date.includes(q) ||
        item.series.toLowerCase().includes(q)
      )
    })
  }, [artworks, category, query])

  const active = activeId ? artworks.find((item) => item.id === activeId) : undefined
  const matchesFilter = active && filtered.includes(active)
  const sequence = matchesFilter ? filtered : artworks
  const activeIdx = active ? sequence.indexOf(active) : -1
  const showWork = useCallback((id: string | null, replace: boolean) => {
    const params = new URLSearchParams(route.query)
    if (id) params.set('work', id)
    else params.delete('work')
    const queryString = params.toString()
    navigate(`/extras/${queryString ? `?${queryString}` : ''}`, replace)
  }, [route.query])

  useEffect(() => {
    if (status === 'ready' && activeId !== null && !active) showWork(null, true)
  }, [status, activeId, active, showWork])

  const openArtwork = (id: string) => {
    openedFromGrid.current = true
    setDirection(0)
    showWork(id, false)
  }
  const closeArtwork = () => {
    if (openedFromGrid.current) {
      window.history.back()
    } else {
      showWork(null, true)
      requestAnimationFrame(() => document.getElementById(`extras-tab-${category}`)?.focus())
    }
  }
  const move = useCallback(
    (step: -1 | 1) => {
      const next = sequence[activeIdx + step]
      if (!next) return
      setDirection(step)
      showWork(next.id, true)
    },
    [activeIdx, sequence, showWork],
  )

  const chooseCategory = (cat: typeof category) => {
    setCategory(cat)
    setVisibleCount(PAGE_SIZE)
  }
  const onTabKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const tabs = Array.from(
      e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    )
    const index = tabs.indexOf(e.currentTarget)
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    tabs[next].click()
    tabs[next].focus()
  }

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      move(e.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, move])

  // 灯箱翻页预取相邻原图，左右切换近乎 0 延迟
  useEffect(() => {
    if (!active || activeIdx < 0) return
    const neighbors = [sequence[activeIdx + 1], sequence[activeIdx - 1]]
    const preloads: HTMLImageElement[] = []
    for (const target of neighbors) {
      if (!target) continue
      const img = new Image()
      img.decoding = 'async'
      img.fetchPriority = 'low'
      img.src = `${BASE}${target.large}`
      preloads.push(img)
    }
    return () => {
      preloads.length = 0
    }
  }, [active, activeIdx, sequence])

  const adminAddLabel = locale === 'en' ? 'Add artwork' : locale === 'ja' ? '作品を追加' : '新增画作'
  const adminEditLabel = locale === 'en' ? 'Edit in admin' : locale === 'ja' ? 'この作品を編集' : '编辑此画作'

  return (
    <div className="extras-view">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">{ui.eyebrow}</div>
          <h2 className="page-title">{ui.title}</h2>
          <div className="page-sub">{ui.sub}</div>
        </div>
        <div className="page-actions">
          <div className="top-search extra-search">
            <Icon name="search" size={14} />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.currentTarget.value)
                setVisibleCount(PAGE_SIZE)
              }}
              placeholder={ui.searchPlaceholder}
              aria-label={ui.searchPlaceholder}
            />
          </div>
          {adminSignedIn && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate('/admin?section=art&action=new')}
            >
              <Icon name="plus" size={14} />
              {adminAddLabel}
            </button>
          )}
        </div>
      </div>

      <div className="extras-toolbar">
        <div className="extras-tabs" role="tablist" aria-label={ui.categories}>
          {CATEGORY_ORDER.map((cat) => {
            const n = counts[cat] ?? 0
            if (status !== 'loading' && cat !== 'all' && n === 0) return null
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                id={`extras-tab-${cat}`}
                aria-controls="extras-results"
                disabled={status === 'loading'}
                tabIndex={category === cat ? 0 : -1}
                aria-selected={category === cat}
                className={`chip${category === cat ? ' active' : ''}`}
                onClick={() => chooseCategory(cat)}
                onKeyDown={onTabKey}
              >
                {ui.cats[cat]}
                <span className="chip-count num">{status === 'loading' ? '…' : n}</span>
              </button>
            )
          })}
        </div>
        <span className="extras-total num" aria-live="polite">
          {status === 'ready' ? interpolate(ui.count, { count: filtered.length }) : '\u00a0'}
        </span>
      </div>

      <div
        id="extras-results"
        role="tabpanel"
        aria-labelledby={`extras-tab-${category}`}
        aria-busy={status === 'loading'}
      >
        {status === 'error' ? (
          <div className="empty">
            <p role="alert">{ui.loadError}</p>
            <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
              {ui.retry}
            </button>
          </div>
        ) : status === 'loading' ? (
          <div className="extras-grid" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`extra-card is-skeleton${i === 0 ? ' is-featured' : ''}`}>
                <div className="extra-cover"><span className="smart-img-skeleton" /></div>
                <div className="extra-body">
                  <div className="skeleton" style={{ height: 16, width: '70%' }} />
                  <div className="skeleton" style={{ height: 12, width: '92%', marginTop: 8 }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <p role="status">{ui.noResults}</p>
            {(query || category !== 'all') && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setQuery('')
                  chooseCategory('all')
                }}
              >
                {ui.clear}
              </button>
            )}
          </div>
        ) : (
          <div className="extras-grid" ref={gridRef} key={category}>
            {filtered.slice(0, visibleCount).map((item, idx) => {
              const featured =
                idx === 0 && category === 'all' && !query.trim() && item.dateType === 'exhibition'
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`extra-card${featured ? ' is-featured' : ''}`}
                  onClick={() => openArtwork(item.id)}
                >
                  <div className="extra-cover">
                    <SmartImage
                      src={`${BASE}${item.thumb}`}
                      alt=""
                      className="extra-cover-smart"
                      eager={idx === 0}
                    />
                    <span className="extra-expand" aria-hidden="true">
                      <Icon name="expand" size={14} />
                    </span>
                  </div>
                  <div className="extra-body">
                    <div className="extra-series-row">
                      <span className="extra-series-pill">{item.series}</span>
                      {item.badge && !item.isbn && (
                        <span className="extra-badge">{item.badge}</span>
                      )}
                      {item.date && (
                        <span className="faint num" style={{ fontSize: 11 }}>
                          {dateLabel(item)}
                        </span>
                      )}
                    </div>
                    <div className="extra-title">{item.title}</div>
                    {item.subtitle && <div className="extra-sub">{item.subtitle}</div>}
                    <p className="extra-desc">{item.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
        )}
        {filtered.length > visibleCount && (
          <div className="extras-more">
            <button
              type="button"
              className="btn"
              onClick={(event) => {
                const fromKeyboard = event.detail === 0
                setVisibleCount(visibleCount + PAGE_SIZE)
                if (fromKeyboard) {
                  requestAnimationFrame(() => {
                    const cards = gridRef.current?.querySelectorAll<HTMLButtonElement>('.extra-card')
                    cards?.[visibleCount]?.focus()
                  })
                }
              }}
            >
              {ui.more}
              <Icon name="down" size={14} />
            </button>
            <span className="num">
              {Math.min(visibleCount, filtered.length)} / {filtered.length}
            </span>
          </div>
        )}
      </div>

      {active && (
        <Modal
          title={active.title}
          subtitle={`${active.series}${active.date ? ` · ${dateLabel(active)}` : ''}${active.isbn ? ` · ISBN ${active.isbn}` : ''}`}
          wide
          onClose={closeArtwork}
          footer={
            <div className="extra-modal-actions">
              <div className="extra-modal-pager">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={activeIdx <= 0}
                  onClick={() => move(-1)}
                >
                  <Icon name="left" size={13} />
                  {ui.prev}
                </button>
                <span className="extra-page-number num" aria-live="polite" aria-atomic="true">
                  {activeIdx + 1} / {sequence.length}
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={activeIdx < 0 || activeIdx >= sequence.length - 1}
                  onClick={() => move(1)}
                >
                  {ui.next}
                  <Icon name="right" size={13} />
                </button>
              </div>
              <div className="row row-wrap" style={{ gap: 8 }}>
                {adminSignedIn && (
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => navigate(`/admin?section=art&id=${encodeURIComponent(active.id)}`)}
                  >
                    <Icon name="edit" size={13} />
                    {adminEditLabel}
                  </button>
                )}
                <a
                  className="btn btn-primary btn-sm"
                  href={active.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {active.sourceLabel || ui.openSource}
                  <Icon name="share" size={13} />
                </a>
              </div>
            </div>
          }
        >
          <div className="extra-modal-layout" data-direction={direction} key={active.id}>
            <div
              className={`extra-modal-stage${active.thumb !== active.large ? ' has-preview' : ''}`}
              onTouchStart={(event) => {
                const touch = event.touches[0]
                gesture.current =
                  event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
              }}
              onTouchCancel={() => {
                gesture.current = null
              }}
              onTouchEnd={(event) => {
                const start = gesture.current
                gesture.current = null
                if (!start || event.touches.length > 0) return
                const touch = event.changedTouches[0]
                const dx = touch.clientX - start.x
                if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(touch.clientY - start.y) * 1.5)
                  move(dx < 0 ? 1 : -1)
              }}
            >
              {active.thumb !== active.large && (
                <img className="extra-modal-preview" src={`${BASE}${active.thumb}`} alt="" decoding="async" />
              )}
              <SmartImage
                src={`${BASE}${active.large}`}
                fallbackSrc={`${BASE}${active.thumb}`}
                alt={active.title}
                className="extra-modal-smart"
                eager
              />
            </div>
            <div className="extra-modal-info">
              <div className="row row-wrap" style={{ gap: 6 }}>
                <span className="badge badge-accent">{ui.cats[active.category]}</span>
                <span className="badge">{active.series}</span>
                {active.badge && <span className="badge num">{active.badge}</span>}
              </div>
              {active.subtitle && <div className="extra-modal-sub">{active.subtitle}</div>}
              <p className="extra-modal-desc">{active.description}</p>
              {active.imageSourceUrl && (
                <a href={active.imageSourceUrl} target="_blank" rel="noopener noreferrer">
                  {ui.viewOriginal} ↗
                </a>
              )}
              {active.additionalSources?.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.label[locale]} ↗
                </a>
              ))}
              {active.copyright && <p className="extra-modal-sub">{active.copyright}</p>}
              {active.artCredit && (
                <p className="extra-modal-sub">
                  {active.artCredit === 'namori' ? ui.namoriCredit : ui.animeCredit}
                </p>
              )}
              {active.authorNote && (
                <div className="storyline-author-quote">
                  <div className="storyline-quote-head">
                    <span className="storyline-quote-label">{ui.authorNote}</span>
                    <a
                      href={active.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="storyline-ig-inline"
                    >
                      {active.sourceLabel} ↗
                    </a>
                  </div>
                  <p lang="ja" style={{ whiteSpace: 'pre-line' }}>
                    {active.authorNote}
                  </p>
                  {active.translation && (
                    <>
                      <div className="storyline-quote-label">{ui.translation}</div>
                      <p lang={locale} style={{ whiteSpace: 'pre-line' }}>
                        {active.translation}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
