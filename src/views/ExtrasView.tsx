import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import { Icon } from '../components/Icon'
import { SmartImage } from '../components/SmartImage'
import { Modal } from '../components/Modal'

const BASE = import.meta.env.BASE_URL

export type ExtraCategory =
  | 'yuruyuri-manga'
  | 'oomuroke-manga'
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
  series: '摇曳百合' | '大室家' | '摇曳百合 & 大室家' | '创作手记'
  thumb: string
  large: string
  description: string
  authorNote?: string
  authorNoteZh?: string
  artCredit?: 'anime-promotion' | 'namori'
  sourceLabel: string
  sourceUrl: string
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
  'anime-visual',
  'celebration',
  'collab-event',
  'sketch-making',
]

export function ExtrasView() {
  const { locale } = useI18n()
  const [items, setItems] = useState<ExtraArtwork[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [category, setCategory] = useState<'all' | ExtraCategory>('all')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<ExtraArtwork | null>(null)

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

  const ui =
    locale === 'en'
      ? {
          eyebrow: 'Gallery Extras',
          title: 'Other Artworks & Covers',
          sub: 'Explore Namori’s manga covers, greetings and sketches alongside promotional art from the YuruYuri and Oomuro-ke anime adaptations.',
          searchPlaceholder: 'Search volume, title, event, year…',
          count: (n: number) => `${n} works`,
          openSource: 'Original source / official page',
          authorNote: "Namori's original note",
          chinese: 'Chinese translation',
          animeCredit: 'Anime promotional artwork · Original manga by Namori',
          namoriCredit: 'Illustrated by Namori',
          loadError: 'The artwork collection could not be loaded.',
          retry: 'Try again',
          noResults: 'No artworks match your search and category.',
          clear: 'Clear filters',
          prev: 'Previous',
          next: 'Next',
          cats: {
            all: 'All',
            'yuruyuri-manga': 'YuruYuri Covers',
            'oomuroke-manga': 'Oomuro-ke Covers',
            'anime-visual': 'Anime & Movies',
            celebration: 'Holiday & Greetings',
            'collab-event': 'Collabs & Exhibitions',
            'sketch-making': 'Sketches & Making-of',
          } as Record<'all' | ExtraCategory, string>,
        }
      : locale === 'ja'
        ? {
            eyebrow: 'Gallery Extras',
            title: 'その他のイラスト・表紙アーカイブ',
            sub: 'なもり先生が描いた単行本の表紙や年賀イラスト、ラフとともに、『ゆるゆり』『大室家』のアニメ・劇場版の宣伝ビジュアルを紹介します。',
            searchPlaceholder: '巻数・イベント名・年などで検索…',
            count: (n: number) => `${n} 点`,
            openSource: '公式ページ・元投稿を見る',
            authorNote: '作者のコメント',
            chinese: '中国語訳',
            animeCredit: 'アニメ宣伝ビジュアル · 原作漫画：なもり',
            namoriCredit: 'イラスト：なもり',
            loadError: '作品一覧を読み込めませんでした。',
            retry: '再読み込み',
            noResults: 'この条件に一致する作品はありません。',
            clear: '絞り込みを解除',
            prev: '前へ',
            next: '次へ',
            cats: {
              all: 'すべて',
              'yuruyuri-manga': 'ゆるゆり表紙',
              'oomuroke-manga': '大室家表紙',
              'anime-visual': 'アニメ・劇場版',
              celebration: '賀図・記念イラスト',
              'collab-event': 'コラボ・展示会',
              'sketch-making': 'ラフ・制作記録',
            } as Record<'all' | ExtraCategory, string>,
          }
        : {
            eyebrow: 'Gallery Extras',
            title: '其他画作 · 封面与特辑别册',
            sub: '翻看 Namori 亲绘的漫画封面、贺图与创作草稿，以及《摇曳百合》《大室家》改编动画和电影的宣传图。',
            searchPlaceholder: '搜索卷数、联动活动、关键词或年份…',
            count: (n: number) => `共 ${n} 项`,
            openSource: '前往官方页 / 原帖',
            authorNote: '原作者附言',
            chinese: '中文译文',
            animeCredit: '动画宣传图 · 原作漫画作者为 Namori',
            namoriCredit: '插画由 Namori 绘制',
            loadError: '暂时无法加载作品目录。',
            retry: '重新加载',
            noResults: '当前分类下没有符合搜索条件的作品。',
            clear: '清除筛选',
            prev: '上一张',
            next: '下一张',
            cats: {
              all: '全部收录',
              'yuruyuri-manga': '摇曳百合单行本封面',
              'oomuroke-manga': '大室家单行本封面',
              'anime-visual': '动画与剧场版视觉',
              celebration: '新年与节庆贺图',
              'collab-event': '联动与画展视觉',
              'sketch-making': '封面线稿与点图',
            } as Record<'all' | ExtraCategory, string>,
          }

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length }
    for (const item of items) map[item.category] = (map[item.category] ?? 0) + 1
    return map
  }, [items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.authorNote ?? '').toLowerCase().includes(q) ||
        (item.authorNoteZh ?? '').includes(q) ||
        item.date.includes(q) ||
        item.series.toLowerCase().includes(q)
      )
    })
  }, [items, category, query])

  const activeIdx = active ? filtered.findIndex((x) => x.id === active.id) : -1

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && activeIdx > 0) setActive(filtered[activeIdx - 1])
      else if (e.key === 'ArrowRight' && activeIdx >= 0 && activeIdx < filtered.length - 1)
        setActive(filtered[activeIdx + 1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, activeIdx, filtered])

  return (
    <div className="extras-view">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">{ui.eyebrow}</div>
          <h2 className="page-title">{ui.title}</h2>
          <div className="page-sub">{ui.sub}</div>
        </div>
        <div className="page-actions">
          <div className="top-search" style={{ width: 240, marginLeft: 0 }}>
            <Icon name="search" size={14} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              aria-label={ui.searchPlaceholder}
            />
          </div>
        </div>
      </div>

      <div className="extras-tabs" role="tablist">
        {CATEGORY_ORDER.map((cat) => {
          const n = counts[cat] ?? 0
          if (cat !== 'all' && n === 0) return null
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`chip${category === cat ? ' active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {ui.cats[cat]}
              <span className="chip-count num">{n}</span>
            </button>
          )
        })}
        {status === 'ready' && (
          <span
            className="faint num"
            aria-live="polite"
            style={{ marginLeft: 'auto', fontSize: 12 }}
          >
            {ui.count(filtered.length)}
          </span>
        )}
      </div>

      {status === 'error' ? (
        <div className="empty">
          <p role="alert">{ui.loadError}</p>
          <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
            {ui.retry}
          </button>
        </div>
      ) : status === 'loading' ? (
        <div className="extras-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="extra-card is-skeleton">
              <div className="extra-cover smart-img-skeleton" />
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
                setCategory('all')
              }}
            >
              {ui.clear}
            </button>
          )}
        </div>
      ) : (
        <div className="extras-grid">
          {filtered.map((item, idx) => {
            const isBook =
              item.category === 'yuruyuri-manga' ||
              item.category === 'oomuroke-manga' ||
              item.category === 'anime-visual'
            return (
              <button
                key={item.id}
                type="button"
                className={`extra-card${isBook ? ' is-book' : ''}`}
                onClick={() => setActive(item)}
              >
                <div className={`extra-cover${isBook ? ' is-portrait' : ''}`}>
                  <SmartImage
                    src={`${BASE}${item.thumb}`}
                    alt={item.title}
                    className="extra-cover-smart"
                    eager={idx < 8}
                  />
                  {item.badge && <span className="extra-badge num">{item.badge}</span>}
                </div>
                <div className="extra-body">
                  <div className="extra-series-row">
                    <span className="extra-series-pill">{item.series}</span>
                    {item.date && (
                      <span className="faint num" style={{ fontSize: 11 }}>
                        {item.date}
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

      {active && (
        <Modal
          title={active.title}
          subtitle={`${active.series}${active.date ? ` · ${active.date}` : ''}${active.isbn ? ` · ISBN ${active.isbn}` : ''}`}
          wide
          onClose={() => setActive(null)}
          footer={
            <div className="row" style={{ width: '100%', justifyContent: 'space-between' }}>
              <div className="row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={activeIdx <= 0}
                  onClick={() => activeIdx > 0 && setActive(filtered[activeIdx - 1])}
                >
                  <Icon name="left" size={13} />
                  {ui.prev}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={activeIdx < 0 || activeIdx >= filtered.length - 1}
                  onClick={() =>
                    activeIdx < filtered.length - 1 && setActive(filtered[activeIdx + 1])
                  }
                >
                  {ui.next}
                  <Icon name="right" size={13} />
                </button>
              </div>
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
          }
        >
          <div className="extra-modal-layout">
            <div className="extra-modal-stage">
              <SmartImage
                key={active.id}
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
                  {active.authorNoteZh && (
                    <>
                      <div className="storyline-quote-label">{ui.chinese}</div>
                      <p lang="zh-CN" style={{ whiteSpace: 'pre-line' }}>
                        {active.authorNoteZh}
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
