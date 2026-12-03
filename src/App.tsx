import { lazy, Suspense, useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { useRoute } from './lib/router'
import { useStore } from './state/store'
import { useI18n } from './i18n'
import { applyItemSeo, applyRouteSeo } from './lib/seo'
import { IS_PUBLIC } from './lib/appMode'
import { Layout } from './components/Layout'
import { Modal, Toasts } from './components/Modal'
import { Icon } from './components/Icon'
import { ErrorBoundary, UnhandledRejectionBanner } from './components/ErrorBoundary'
import { StorageBanner } from './components/StorageBanner'
import { SmoothScroll } from './components/SmoothScroll'
import { HomeView } from './views/HomeView'
import { warmCommonRoutesOnIdle } from './lib/prefetch'

const ExtrasView = lazy(() => import('./views/ExtrasView').then((m) => ({ default: m.ExtrasView })))
const CalendarView = lazy(() => import('./views/CalendarView').then((m) => ({ default: m.CalendarView })))
const GalleryView = lazy(() => import('./views/GalleryView').then((m) => ({ default: m.GalleryView })))
const SearchView = lazy(() => import('./views/SearchView').then((m) => ({ default: m.SearchView })))
const StorylineView = lazy(() => import('./views/StorylineView').then((m) => ({ default: m.StorylineView })))
const DateFindView = lazy(() => import('./views/DateFindView').then((m) => ({ default: m.DateFindView })))
const ReaderView = lazy(() => import('./views/ReaderView').then((m) => ({ default: m.ReaderView })))
const CharactersView = lazy(() => import('./views/CharactersView').then((m) => ({ default: m.CharactersView })))
const RelationsView = lazy(() => import('./views/RelationsView').then((m) => ({ default: m.RelationsView })))
const StatsView = lazy(() => import('./views/StatsView').then((m) => ({ default: m.StatsView })))
const AboutView = lazy(() => import('./views/AboutView').then((m) => ({ default: m.AboutView })))
const AdminAccessView = lazy(() => import('./views/AdminAccessView').then((m) => ({ default: m.AdminAccessView })))
const DetailView = lazy(() => import('./views/DetailView').then((m) => ({ default: m.DetailView })))
// 管理端视图只在 admin 构建中打包；public 构建会把下面的分支整体折叠掉。
const ReviewView =
  __APP_MODE__ === 'public' ? null : lazy(() => import('./views/ReviewView').then((m) => ({ default: m.ReviewView })))
const DiaryReviewView =
  __APP_MODE__ === 'public'
    ? null
    : lazy(() => import('./views/DiaryReviewView').then((m) => ({ default: m.DiaryReviewView })))
const TagsView =
  __APP_MODE__ === 'public' ? null : lazy(() => import('./views/TagsView').then((m) => ({ default: m.TagsView })))
const CollectionsView =
  __APP_MODE__ === 'public'
    ? null
    : lazy(() => import('./views/CollectionsView').then((m) => ({ default: m.CollectionsView })))
const DataView =
  __APP_MODE__ === 'public' ? null : lazy(() => import('./views/DataView').then((m) => ({ default: m.DataView })))
const CharacterTaggingView =
  __APP_MODE__ === 'public'
    ? null
    : lazy(() =>
        import('./views/CharacterTaggingView').then((m) => ({ default: m.CharacterTaggingView })),
      )

function ViewFallback({ admin = false }: { admin?: boolean }) {
  const { t } = useI18n()
  return (
    <div className="view-skeleton" role="status" aria-live="polite">
      <div className="view-skeleton-head">
        <span className="skeleton" style={{ width: 92, height: 20, borderRadius: 7 }} />
        <span className="skeleton" style={{ width: 'min(260px, 60%)', height: 34, borderRadius: 10 }} />
        <span className="skeleton" style={{ width: 'min(420px, 85%)', height: 15, borderRadius: 6 }} />
      </div>
      <div className="view-skeleton-grid" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="view-skeleton-card">
            <div className="skeleton view-skeleton-media" />
            <div className="skeleton" style={{ width: '68%', height: 14, borderRadius: 6 }} />
            <div className="skeleton" style={{ width: '44%', height: 11, borderRadius: 5 }} />
          </div>
        ))}
      </div>
      <span className="sr-only">{t(admin ? 'shell.app.adminLoading' : 'shell.app.loading')}</span>
    </div>
  )
}

function adminOnly(view: JSX.Element | null, fallback: JSX.Element = <HomeView />) {
  return view ? <Suspense fallback={<ViewFallback admin />}>{view}</Suspense> : fallback
}

function CurrentView({ route }: { route: ReturnType<typeof useRoute> }) {
  switch (route.name) {
    case 'home':
      return <HomeView />
    case 'calendar':
      return <CalendarView route={route} />
    case 'gallery':
      return <GalleryView route={route} />
    case 'search':
      return <SearchView route={route} />
    case 'review':
      return adminOnly(ReviewView ? <ReviewView /> : null)
    case 'diary-review':
      return adminOnly(DiaryReviewView ? <DiaryReviewView /> : null)
    case 'tags':
      return adminOnly(TagsView ? <TagsView /> : null)
    case 'characters':
      return <CharactersView route={route} />
    case 'relations':
      return <RelationsView />
    case 'extras':
      return <ExtrasView route={route} />
    case 'character-tagging':
      return adminOnly(CharacterTaggingView ? <CharacterTaggingView /> : null)
    case 'collections':
    case 'collection':
      return adminOnly(CollectionsView ? <CollectionsView route={route} /> : null)
    case 'storylines':
    case 'storyline':
      return <StorylineView route={route} />
    case 'datefind':
      return <DateFindView route={route} />
    case 'reader':
      return <ReaderView route={route} />
    case 'stats':
      return <StatsView />
    case 'data':
      return adminOnly(DataView ? <DataView /> : null)
    case 'about':
      return <AboutView />
    case 'admin':
      return <AdminAccessView route={route} />
    case 'item':
      return <GalleryView route={route} />
    default:
      return <HomeView />
  }
}

export default function App() {
  const { loading, error, toasts, dismissToast, openRandom, itemMap, getDate, annotations, tagMap, storylines } = useStore()
  const { t, locale } = useI18n()
  const route = useRoute()
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  useEffect(() => {
    if (route.name === 'item') {
      if (loading) return
      const item = itemMap.get(route.param)
      if (item) {
        const tags = (annotations[item.id]?.tags ?? []).flatMap((id) => {
          const tag = tagMap.get(id)
          return tag ? [tag.name] : []
        })
        applyItemSeo(item, getDate(item), tags)
        return
      }
    }
    const story = route.name === 'storyline' ? storylines.find((entry) => entry.id === route.param) : undefined
    applyRouteSeo(route, story)
  }, [route, storylines, locale, loading, itemMap, getDate, annotations, tagMap])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (route.name === 'admin') return
      const target = e.target as HTMLElement
      const typing =
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) ||
        target?.isContentEditable ||
        Boolean(target?.closest?.('[role="combobox"], [role="listbox"]'))
      if (e.key === '/' && !typing) {
        e.preventDefault()
        document.querySelector<HTMLInputElement>('.top-search input')?.focus()
      } else if (e.key === '?' && !typing) {
        setShortcutsOpen(true)
      } else if (e.key.toLowerCase() === 'r' && !typing && !e.ctrlKey && !e.metaKey) {
        openRandom()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openRandom, route.name])

  useEffect(() => {
    warmCommonRoutesOnIdle()
  }, [])

  if (error) {
    return (
      <div className="loading-screen" style={{ padding: 40, textAlign: 'center' }}>
        <div className="empty-title">{IS_PUBLIC ? t('shell.error.boundaryTitle') : t('shell.app.noIndexTitle')}</div>
        {IS_PUBLIC ? (
          <button className="btn" onClick={() => window.location.reload()}>{t('shell.error.retry')}</button>
        ) : (
          <div className="muted">
            {t('shell.app.noIndexHintBefore')} <code>npm run data</code>{t('shell.app.noIndexHintAfter', { error })}
          </div>
        )}
      </div>
    )
  }

  return (
    <MotionConfig reducedMotion="user" transition={{ type: 'spring', duration: 0.32, bounce: 0 }}>
      <SmoothScroll disabled={route.name === 'reader' || route.name === 'item' || shortcutsOpen} />
      <Layout route={route} onShowShortcuts={() => setShortcutsOpen(true)}>
        {loading ? (
          <ViewFallback />
        ) : (
          <Suspense fallback={<ViewFallback />}>
            <ErrorBoundary key={`${route.name}:${route.param}`}>
              <CurrentView route={route} />
            </ErrorBoundary>
          </Suspense>
        )}
      </Layout>
      {!loading && route.name === 'item' && route.param && (
        <Suspense fallback={null}>
          <ErrorBoundary key={`detail:${route.param}`}>
            <DetailView itemId={route.param} showTranslation={route.query.get('tab') === 'translate'} />
          </ErrorBoundary>
        </Suspense>
      )}
      {shortcutsOpen && <ShortcutPanel onClose={() => setShortcutsOpen(false)} />}
      <Toasts toasts={toasts} onDismiss={dismissToast} />
      {!IS_PUBLIC && <StorageBanner />}
      <UnhandledRejectionBanner />
    </MotionConfig>
  )
}

function ShortcutPanel({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const rows: [string, string][] = [
    ['← / →', t('shell.shortcuts.prevNext')],
    ['Esc', t('shell.shortcuts.close')],
    ['/', t('shell.shortcuts.focusSearch')],
    ['R', t('shell.shortcuts.random')],
    ...(!IS_PUBLIC ? [['F', t('shell.shortcuts.favorite')] as [string, string]] : []),
    ['1 / 2', t(IS_PUBLIC ? 'shell.shortcuts.tabs' : 'shell.shortcuts.adminTabs')],
    ['?', t('shell.shortcuts.panel')],
  ]
  return (
    <Modal title={t('shell.shortcuts.title')} onClose={onClose}>
      <div className="shortcut-list">
        {rows.map(([key, desc]) => (
          <div key={key} className="shortcut-row">
            <kbd>{key}</kbd>
            <span>{desc}</span>
            <Icon name="info" size={14} />
          </div>
        ))}
      </div>
    </Modal>
  )
}
