import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { Route } from '../lib/router'
import { navigate, openItem } from '../lib/router'
import { useStore } from '../state/store'
import { Icon } from '../components/Icon'
import { IconSwap } from '../components/MotionPrimitives'
import { SmartImage } from '../components/SmartImage'
import { hasTranslation } from '../lib/filtering'
import { parseStructuredZh } from '../lib/translation-format'
import { formatFullDate, weekdayLabel } from '../lib/dates'
import { IS_PUBLIC } from '../lib/appMode'
import { useI18n } from '../i18n'

const BASE = import.meta.env.BASE_URL
const SCOPE_KEY = 'namori.reader.scope'

type Scope = 'all' | 'diary'

const dateValue = (iso: string) => {
  const time = Date.parse(iso)
  return Number.isNaN(time) ? 0 : time
}

export function ReaderView({ route }: { route: Route }) {
  const { items, confirmedDiaryItems, getDate, annotations, ensureTranslation, toggleFavorite, notify } = useStore()
  const { t, locale } = useI18n()
  const [scope, setScope] = useState<Scope>(() => (localStorage.getItem(SCOPE_KEY) === 'all' ? 'all' : 'diary'))
  const ordered = useMemo(() => {
    const pool = scope === 'diary' ? confirmedDiaryItems : items
    return [...pool].sort((a, b) => getDate(a).iso.localeCompare(getDate(b).iso) || a.postIndex - b.postIndex)
  }, [scope, items, confirmedDiaryItems, getDate])
  const startId = route.query.get('start')
  const [index, setIndex] = useState(() => {
    const startItem = startId ? items.find((i) => i.id === startId) : undefined
    if (!startItem) return 0
    const found = ordered.findIndex((i) => i.id === startId)
    if (found >= 0) return found
    const target = dateValue(getDate(startItem).iso)
    let best = 0
    let bestDistance = Infinity
    ordered.forEach((entry, position) => {
      const distance = Math.abs(dateValue(getDate(entry).iso) - target)
      if (distance < bestDistance) {
        bestDistance = distance
        best = position
      }
    })
    return best
  })
  const [chrome, setChrome] = useState(true)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const [turnDir, setTurnDir] = useState<-1 | 0 | 1>(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const shellRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const swipeRef = useRef<{ x: number; y: number } | null>(null)

  const safeIndex = ordered.length ? Math.min(Math.max(0, index), ordered.length - 1) : 0
  const item = ordered[safeIndex]
  const itemId = item?.id
  const [readyId, setReadyId] = useState<string>()
  const markReady = useCallback(() => setReadyId(itemId), [itemId])
  const date = item ? getDate(item) : null
  const ann = item ? annotations[item.id] : undefined
  const localizedSlot =
    ann?.translation?.slots?.find((s) => s.lang === locale && s.text.trim())?.text?.trim() ??
    ann?.translation?.slots?.find((s) => s.lang === 'zh' && s.text.trim())?.text?.trim() ??
    ''
  const structuredSections = useMemo(
    () => (localizedSlot ? parseStructuredZh(localizedSlot) : []),
    [localizedSlot],
  )

  const stepPage = useCallback(
    (delta: -1 | 1) => {
      setTurnDir(delta)
      setIndex((i) => Math.min(Math.max(0, ordered.length - 1), Math.max(0, i + delta)))
    },
    [ordered.length],
  )

  useEffect(() => {
    if (drawerOpen && itemId) ensureTranslation(itemId)
  }, [drawerOpen, itemId, ensureTranslation])

  // 计算年份刻度位置，方便用户在时间轴上快速跳转到各年起点
  const yearMarks = useMemo(() => {
    if (ordered.length < 2) return []
    const marks: { year: number; index: number; pct: number }[] = []
    let prevYear = 0
    ordered.forEach((entry, pos) => {
      const y = getDate(entry).year
      if (y && y !== prevYear) {
        prevYear = y
        marks.push({ year: y, index: pos, pct: (pos / (ordered.length - 1)) * 100 })
      }
    })
    return marks
  }, [ordered, getDate])

  // 当前页显示后再预取前后页，避免慢网络下几张大图争抢首屏带宽。
  useEffect(() => {
    if (!itemId || readyId !== itemId || dragging) return
    const offsets = [1, 2, -1, 3, -2, 4]
    const preloaded: HTMLImageElement[] = []
    for (const offset of offsets) {
      const neighbor = ordered[safeIndex + offset]
      if (!neighbor) continue
      const img = new Image()
      img.decoding = 'async'
      img.fetchPriority = 'low'
      img.src = `${BASE}${neighbor.large}`
      preloaded.push(img)
    }
    return () => {
      preloaded.length = 0
    }
  }, [safeIndex, ordered, dragging, itemId, readyId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName)) return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepPage(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepPage(1)
      } else if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        setDrawerOpen((open) => !open)
      } else if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false)
      } else if (e.key.toLowerCase() === 'f' && item) {
        toggleFavorite([item.id])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stepPage, drawerOpen, item, toggleFavorite])

  // 鼠标静止 3.5 秒后淡出控制条（拖拽进度条或展开译文便签时保持常显）
  useEffect(() => {
    if (dragging || drawerOpen || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      setChrome(true)
      return
    }
    let timer = window.setTimeout(() => setChrome(false), 3500)
    const onMove = () => {
      setChrome(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setChrome(false), 3500)
    }
    window.addEventListener('mousemove', onMove)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('mousemove', onMove)
    }
  }, [dragging, drawerOpen])

  const indexFromClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current
      if (!track || ordered.length <= 1) return 0
      const rect = track.getBoundingClientRect()
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)))
      return Math.round(ratio * (ordered.length - 1))
    },
    [ordered.length],
  )

  const onTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const targetIdx = indexFromClientX(event.clientX)
    setDragging(true)
    setHoverIdx(targetIdx)
    setIndex(targetIdx)
  }

  const onTrackPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const targetIdx = indexFromClientX(event.clientX)
    setHoverIdx(targetIdx)
    if (dragging) setIndex(targetIdx)
  }

  const onTrackPointerUp = () => {
    setDragging(false)
  }

  if (!item || !date) {
    return (
      <div className="reader-empty">
        <p>{IS_PUBLIC ? t('browse.reader.emptyPublic') : t('browse.reader.empty')}</p>
        <button className="btn" onClick={() => navigate(IS_PUBLIC ? '/' : '/gallery')}>
          {IS_PUBLIC ? t('browse.reader.backHome') : t('browse.reader.goGallery')}
        </button>
      </div>
    )
  }

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await shellRef.current?.requestFullscreen()
    } catch {
      notify(t('browse.reader.fullscreenUnsupported'), 'default')
    }
  }

  const switchScope = (next: Scope) => {
    if (next === scope) return
    localStorage.setItem(SCOPE_KEY, next)
    const current = ordered[safeIndex]
    const pool = next === 'diary' ? confirmedDiaryItems : items
    const nextOrdered = [...pool].sort(
      (a, b) => getDate(a).iso.localeCompare(getDate(b).iso) || a.postIndex - b.postIndex,
    )
    let nextIndex = 0
    if (current) {
      const found = nextOrdered.findIndex((entry) => entry.id === current.id)
      if (found >= 0) {
        nextIndex = found
      } else {
        const target = dateValue(getDate(current).iso)
        let bestDist = Infinity
        nextOrdered.forEach((entry, position) => {
          const dist = Math.abs(dateValue(getDate(entry).iso) - target)
          if (dist < bestDist) {
            bestDist = dist
            nextIndex = position
          }
        })
      }
    }
    setIndex(nextIndex)
    setScope(next)
  }

  const pct = ordered.length > 1 ? (safeIndex / (ordered.length - 1)) * 100 : 100
  const previewItem = hoverIdx !== null ? ordered[hoverIdx] : null
  const previewDate = previewItem ? getDate(previewItem) : null
  const previewPct =
    hoverIdx !== null && ordered.length > 1 ? (hoverIdx / (ordered.length - 1)) * 100 : pct
  const hasTrans = hasTranslation(ann)
  const openReaderDetails = () => {
    navigate(`/reader/?start=${encodeURIComponent(item.id)}`, true)
    openItem(item.id, hasTrans)
  }
  const detailBtnLabel =
    locale === 'en' ? 'Full details' : locale === 'ja' ? '詳細を開く' : '查看详情'
  const noteBtnLabel =
    locale === 'en' ? 'Translation (T)' : locale === 'ja' ? '訳文メモ (T)' : '译文便签 (T)'
  const noteLoadingLabel =
    locale === 'en' ? 'Loading translation…' : locale === 'ja' ? '訳文を読み込み中…' : '正在加载译文…'
  const noteEmptyLabel =
    locale === 'en' ? 'No translation recorded for this page yet.' : locale === 'ja' ? 'このページの訳文はまだありません。' : '本页暂未录入译文。'

  return (
    <div className={`reader${chrome ? '' : ' chrome-hidden'}`} ref={shellRef}>
      <div className="reader-chrome reader-top">
        <button className="btn btn-sm exit-pill-btn reader-exit-btn" onClick={() => navigate('/gallery')}>
          <Icon name="backArrow" size={14} />
          <span>{t('browse.reader.exit')}</span>
        </button>

        <div className={`reader-scrubber${dragging ? ' is-dragging' : ''}`}>
          <div
            ref={trackRef}
            className="reader-scrubber-hit"
            role="slider"
            tabIndex={0}
            aria-label={t('shell.nav.reader')}
            aria-valuemin={1}
            aria-valuemax={ordered.length}
            aria-valuenow={safeIndex + 1}
            aria-valuetext={`${date.iso} (${safeIndex + 1}/${ordered.length})`}
            onPointerDown={onTrackPointerDown}
            onPointerMove={onTrackPointerMove}
            onPointerUp={onTrackPointerUp}
            onPointerCancel={onTrackPointerUp}
            onPointerLeave={() => !dragging && setHoverIdx(null)}
            onKeyDown={(e) => {
              if (e.key === 'Home' || e.key === 'End') {
                e.preventDefault()
                setIndex(e.key === 'Home' ? 0 : ordered.length - 1)
              }
            }}
          >
            <div className="reader-scrubber-track">
              <div className="reader-scrubber-fill" style={{ width: `${pct}%` }} />
              {yearMarks.map((mark) => (
                <span
                  key={mark.year}
                  className={`reader-scrubber-tick${mark.pct <= pct ? ' is-passed' : ''}`}
                  style={{ left: `${mark.pct}%` }}
                  title={`${mark.year}`}
                />
              ))}
              <span className="reader-scrubber-thumb" style={{ left: `${pct}%` }} />
            </div>
            {hoverIdx !== null && previewDate && (
              <div
                className="reader-scrubber-tip"
                style={{ left: `clamp(52px, ${previewPct}%, calc(100% - 52px))` }}
              >
                <span className="num">{previewDate.iso}</span>
                <span className="reader-scrubber-tip-sep">·</span>
                <span className="num">#{hoverIdx + 1}</span>
              </div>
            )}
          </div>
          {yearMarks.length > 1 && (
            <div className="reader-scrubber-years">
              {yearMarks.map((mark) => (
                <button
                  key={mark.year}
                  type="button"
                  className={`reader-year-pill${date.year === mark.year ? ' active' : ''}`}
                  style={{ left: `clamp(18px, ${mark.pct}%, calc(100% - 18px))` }}
                  onClick={() => setIndex(mark.index)}
                >
                  {mark.year}
                </button>
              ))}
            </div>
          )}
        </div>

        {(!IS_PUBLIC || items.length !== confirmedDiaryItems.length) && (
          <div className="reader-scope" role="tablist" aria-label={t('browse.reader.scopeAria')}>
            <button
              className={scope === 'all' ? 'active' : ''}
              onClick={() => switchScope('all')}
              role="tab"
              aria-selected={scope === 'all'}
            >
              {t('common.all')}
            </button>
            <button
              className={scope === 'diary' ? 'active' : ''}
              onClick={() => switchScope('diary')}
              role="tab"
              aria-selected={scope === 'diary'}
            >
              {t('browse.reader.scopeDiary')}
            </button>
          </div>
        )}
        <span className="num reader-count">
          {safeIndex + 1} / {ordered.length}
        </span>
        <button className="icon-btn" onClick={() => toggleFavorite([item.id])} title={t('browse.reader.favorite')}>
          <IconSwap iconKey={ann?.favorite ? 'fav' : 'unfav'}>
            <Icon name={ann?.favorite ? 'heartFill' : 'heart'} size={17} />
          </IconSwap>
        </button>
        <button className="icon-btn" onClick={toggleFullscreen} title={t('browse.reader.fullscreen')}>
          <Icon name="expand" size={17} />
        </button>
      </div>

      <button
        className="reader-nav left"
        onClick={() => stepPage(-1)}
        disabled={safeIndex === 0}
        aria-label={t('browse.reader.prevPage')}
      >
        <Icon name="left" size={22} />
      </button>

      <div
        className={`reader-page${drawerOpen ? ' has-drawer' : ''}`}
        onTouchStart={(event) => {
          const touch = event.touches[0]
          swipeRef.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
        }}
        onTouchCancel={() => {
          swipeRef.current = null
        }}
        onTouchEnd={(event) => {
          const start = swipeRef.current
          swipeRef.current = null
          if (!start || event.touches.length > 0) return
          const touch = event.changedTouches[0]
          const dx = touch.clientX - start.x
          if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(touch.clientY - start.y) * 1.4) {
            stepPage(dx < 0 ? 1 : -1)
          }
        }}
      >
        <div
          key={item.id}
          className="reader-frame"
          data-turn={turnDir}
          style={{
            background: item.color,
            aspectRatio: `${item.w} / ${item.h}`,
            width: `min(100%, ${item.w}px, calc((100vh - 220px) * ${item.w / item.h}))`,
          }}
        >
          <SmartImage
            key={item.id}
            src={`${BASE}${item.large}`}
            fallbackSrc={`${BASE}${item.thumb}`}
            alt={t('browse.reader.imageAlt', { date: date.iso })}
            className="reader-smart-img"
            style={{ width: '100%', height: '100%' }}
            imgStyle={{ width: '100%', height: '100%' }}
            onReady={markReady}
            eager
          />
        </div>
        {drawerOpen && (
          <aside className="reader-note-drawer" aria-label={noteBtnLabel}>
            <div className="reader-note-head">
              <span className="reader-note-title">
                <Icon name="translate" size={14} />
                {noteBtnLabel.replace(' (T)', '')}
              </span>
              <div className="row" style={{ gap: 6 }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={openReaderDetails}>
                  {detailBtnLabel}
                </button>
                <button
                  type="button"
                  className="icon-btn close-icon-btn is-compact"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={t('shell.aria.close')}
                >
                  <Icon name="close" size={14} />
                </button>
              </div>
            </div>
            <div className="reader-note-body" data-lenis-prevent>
              {structuredSections.length > 0 ? (
                <div className="translation-structured">
                  {structuredSections.map((sec, sIdx) => (
                    <div key={sIdx} className={`translation-section is-${sec.tone}`}>
                      {sec.tag && <span className="translation-section-tag">{sec.tag}</span>}
                      <p className="translation-section-body">{sec.body}</p>
                    </div>
                  ))}
                </div>
              ) : hasTrans ? (
                <div className="faint" style={{ fontSize: 13 }}>{noteLoadingLabel}</div>
              ) : (
                <div className="faint" style={{ fontSize: 13 }}>{noteEmptyLabel}</div>
              )}
            </div>
          </aside>
        )}
      </div>

      <button
        className="reader-nav right"
        onClick={() => stepPage(1)}
        disabled={safeIndex === ordered.length - 1}
        aria-label={t('browse.reader.nextPage')}
      >
        <Icon name="right" size={22} />
      </button>

      <div className="reader-chrome reader-bottom">
        <div className="reader-date">
          <span className="hand">{t('common.monthDay', { month: date.month, day: date.day })}</span>
          <span className="num">{date.year}</span>
          <span className="faint">
            {weekdayLabel(date.iso)} · {t('browse.reader.published', { date: formatFullDate(item.publishedAt) })}
          </span>
        </div>
        <div className="reader-bottom-actions">
          <button
            className={`btn btn-sm${drawerOpen ? ' btn-primary' : ' btn-soft'}`}
            onClick={() => setDrawerOpen((open) => !open)}
          >
            <Icon name="translate" size={13} />
            {noteBtnLabel}
          </button>
          <button className="btn btn-soft btn-sm" onClick={openReaderDetails}>
            <Icon name="info" size={13} />
            {detailBtnLabel}
          </button>
          <div className="reader-hint faint">{t('browse.reader.hint')}</div>
        </div>
      </div>
    </div>
  )
}
