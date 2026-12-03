import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArchiveLink } from './ArchiveLink'
import { Icon } from './Icon'
import { IconSwap } from './MotionPrimitives'
import { LocaleSwitch } from './LocaleSwitch'
import { useStore } from '../state/store'
import { useAdminAuth } from '../state/adminAuth'
import { navigate, type Route } from '../lib/router'
import { effectiveDate, parseDateQuery, dayQueryOf } from '../lib/dates'
import { IS_PUBLIC } from '../lib/appMode'
import { restoreFilesFromTrash } from '../lib/trash'
import { prefetchRoute } from '../lib/prefetch'
import { useI18n } from '../i18n'
import { siteFooterLinks } from '../site-config'
import { adminLabel } from '../lib/admin-route'

const PUBLIC_PATHS = new Set(['/', '/calendar', '/gallery', '/storylines', '/reader', '/extras', '/relations', '/search', '/characters', '/stats', '/about', '/admin'])
const SIDEBAR_KEY = 'namori.sidebar.collapsed'

interface NavEntry {
  path: string
  label: string
  icon: string
  count?: number
  badge?: boolean
}

export function Layout({ route, children, onShowShortcuts }: { route: Route; children: ReactNode; onShowShortcuts: () => void }) {
  const {
    items,
    openRandom,
    workCount,
    itemMap,
    pendingReviewItems,
    annotations,
    tags,
    collections,
    theme,
    toggleTheme,
    lastDeletion,
    undoDelete,
    notify,
  } = useStore()
  const { t, locale } = useI18n()
  const adminAuth = useAdminAuth()
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const [term, setTerm] = useState(route.query.get('q') ?? '')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const mobileSearchRef = useRef<HTMLDivElement>(null)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_KEY) === '1')
  const [undoVisible, setUndoVisible] = useState(false)

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0')
  }, [collapsed])

  useEffect(() => {
    if (!lastDeletion?.length) {
      setUndoVisible(false)
      return
    }
    setUndoVisible(true)
    const timer = window.setTimeout(() => setUndoVisible(false), 10000)
    return () => window.clearTimeout(timer)
  }, [lastDeletion])

  const handleUndo = async () => {
    if (!lastDeletion?.length) return
    const files = lastDeletion.flatMap((id) => {
      const item = itemMap.get(id)
      return item ? [item.file] : []
    })
    await restoreFilesFromTrash(files)
    undoDelete()
    notify(t('shell.undo.restored', { count: lastDeletion.length }), 'success')
  }

  useEffect(() => setMobileOpen(false), [route])
  useEffect(() => setSearchOpen(false), [route])

  // 移动端搜索展开时：点空白、Esc 或向下滚动都收起
  useEffect(() => {
    if (!searchOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (mobileSearchRef.current?.contains(event.target as Node)) return
      setSearchOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSearchOpen(false)
    }
    const onScroll = () => setSearchOpen(false)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [searchOpen])
  useEffect(() => {
    if (!mobileOpen) return
    const sidebar = sidebarRef.current
    if (!sidebar) return
    const trigger = menuTrigger.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const first = sidebar.querySelector<HTMLButtonElement>('.sidebar-close')
    first?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const stops = Array.from(sidebar.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input')).filter(el => el.getClientRects().length)
      const target = event.shiftKey ? stops[stops.length - 1] : stops[0]
      if (document.activeElement === (event.shiftKey ? stops[0] : stops[stops.length - 1])) {
        event.preventDefault()
        target?.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 761px)')
    const dismiss = () => { if (desktop.matches) setMobileOpen(false) }
    desktop.addEventListener('change', dismiss)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      desktop.removeEventListener('change', dismiss)
      window.removeEventListener('keydown', onKey)
      trigger?.focus({ preventScroll: true })
    }
  }, [mobileOpen])

  const pendingCount = useMemo(
    () => items.filter((item) => !effectiveDate(item, annotations[item.id]).confirmed).length,
    [items, annotations],
  )

  const groups: { label: string; items: NavEntry[] }[] = [
    {
      label: t('shell.nav.browse'),
      items: [
        { path: '/', label: t('shell.nav.home'), icon: 'home' },
        { path: '/calendar', label: t('shell.nav.calendar'), icon: 'calendar' },
        { path: '/gallery', label: t('shell.nav.gallery'), icon: 'gallery', count: workCount },
        { path: '/storylines', label: t('shell.nav.storylines'), icon: 'storyline' },
        { path: '/reader', label: t('shell.nav.reader'), icon: 'book' },
        { path: '/extras', label: t('shell.page.extras.title'), icon: 'artwork' },
        { path: '/search', label: t('shell.nav.search'), icon: 'search' },
        ...(IS_PUBLIC ? [{ path: '/stats', label: t('shell.nav.stats'), icon: 'chart' }] : []),
      ],
    },
    {
      label: t('shell.nav.organize'),
      items: [
        { path: '/tags', label: t('shell.nav.tags'), icon: 'tag', count: tags.length },
        { path: '/characters', label: t('shell.nav.characters'), icon: 'users' },
        { path: '/relations', label: t('shell.page.relations.title'), icon: 'network' },
        { path: '/character-tagging', label: t('shell.nav.characterTagging'), icon: 'eye' },
        { path: '/collections', label: t('shell.nav.collections'), icon: 'folder', count: collections.length },
        { path: '/diary-review', label: t('shell.nav.diaryReview'), icon: 'checkSquare', count: pendingReviewItems.length },
        { path: '/review', label: t('shell.nav.dateReview'), icon: 'check', count: pendingCount },
      ],
    },
    {
      label: t('shell.nav.tools'),
      items: [
        ...(IS_PUBLIC ? [] : [{ path: '/stats', label: t('shell.nav.stats'), icon: 'chart' }]),
        { path: '/data', label: t('shell.nav.data'), icon: 'database' },
        { path: '/about', label: t('shell.nav.about'), icon: 'info' },
        { path: '/admin', label: adminLabel[locale], icon: 'edit' },
      ],
    },
  ]

  const visibleGroups = IS_PUBLIC
    ? groups
        .map((group) => ({ ...group, items: group.items.filter((entry) => PUBLIC_PATHS.has(entry.path)) }))
        .filter((group) => group.items.length > 0)
    : groups

  const activePath =
    route.name === 'collection'
      ? '/collections'
      : route.name === 'storyline'
        ? '/storylines'
        : route.name === 'item'
          ? ''
          : route.name === 'home'
            ? '/'
            : `/${route.name}`

  const pageTitle = route.name === 'admin' ? adminLabel[locale] : route.name === 'storyline' && IS_PUBLIC
    ? t('shell.nav.storylines') : t(`shell.page.${route.name}.title`)

  const submitSearch = () => {
    const q = term.trim()
    const dateQuery = parseDateQuery(q)
    if (dateQuery) {
      navigate(`/datefind?md=${dayQueryOf(dateQuery)}${dateQuery.year ? `&y=${dateQuery.year}` : ''}`)
      return
    }
    navigate(`/search${q ? `?q=${encodeURIComponent(q)}` : ''}`)
  }

  return (
    <div className={`app-shell${collapsed ? ' is-collapsed' : ''}`}>
      <a className="archive-skip" href="#archive-main" onClick={(event) => {
        event.preventDefault()
        mainRef.current?.focus()
      }}>{locale === 'ja' ? '本文へ移動' : locale === 'en' ? 'Skip to content' : '跳至正文'}</a>
      {mobileOpen && (
        <button className="mobile-nav-backdrop" onClick={() => setMobileOpen(false)} aria-label={t('shell.aria.closeNav')} />
      )}
      <aside ref={sidebarRef} id="site-navigation" role={mobileOpen ? 'dialog' : undefined} aria-modal={mobileOpen || undefined} aria-label={t('shell.nav.browse')} className={`sidebar${mobileOpen ? ' open' : ''}`}>
        <div className="brand">
          <ArchiveLink className="brand-home" to="/" aria-label={t('shell.siteName')}>
            <div className="brand-mark">
              <img src={`${import.meta.env.BASE_URL}namori_icon.webp`} alt="" />
            </div>
            <div className="brand-text">
              <div className="brand-title">{t('shell.siteName')}</div>
              <div className="brand-sub">{t('shell.brandSub')}</div>
            </div>
          </ArchiveLink>
          <button className="icon-btn close-icon-btn is-compact sidebar-close" onClick={() => setMobileOpen(false)} aria-label={t('shell.aria.closeNav')}>
            <Icon name="close" size={15} />
          </button>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {visibleGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((entry) => {
                const isAdminItem = entry.path === '/admin'
                const isActive = activePath === entry.path
                return (
                  <ArchiveLink
                    key={entry.path}
                    to={entry.path}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={entry.label}
                    className={`nav-item${isActive ? ' active' : ''}${isAdminItem && adminAuth.isAuthenticated ? ' is-admin-live' : ''}`}
                    title={isAdminItem && adminAuth.isAuthenticated && adminAuth.account ? `${entry.label} · @${adminAuth.account}` : entry.label}
                    onClick={() => setMobileOpen(false)}
                  >
                    {isActive && (
                      <span className="nav-active-pill" aria-hidden="true" />
                    )}
                    <Icon name={isAdminItem && adminAuth.isAuthenticated ? 'shield' : entry.icon} className="nav-icon" size={17} />
                    <span className="nav-text">
                      {isAdminItem && adminAuth.isAuthenticated && adminAuth.account
                        ? `@${adminAuth.account}`
                        : entry.label}
                    </span>
                    {isAdminItem && adminAuth.isAuthenticated ? (
                      <span className="admin-live-dot" aria-hidden="true" />
                    ) : typeof entry.count === 'number' && entry.count > 0 ? (
                      <span className="nav-badge">{entry.count > 999 ? `${Math.floor(entry.count / 100) / 10}k` : entry.count}</span>
                    ) : null}
                  </ArchiveLink>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-toggle-bar">
          <button
            className="nav-item sidebar-toggle"
            onClick={() => setCollapsed((value) => !value)}
            title={collapsed ? t('shell.sidebar.expand') : t('shell.sidebar.collapse')}
            aria-label={collapsed ? t('shell.sidebar.expand') : t('shell.sidebar.collapse')}
            aria-pressed={collapsed}
          >
            <IconSwap iconKey={collapsed ? 'right' : 'left'}>
              <Icon name={collapsed ? 'right' : 'left'} className="nav-icon" size={17} />
            </IconSwap>
            <span className="nav-text">{collapsed ? t('shell.sidebar.expand') : t('shell.sidebar.collapse')}</span>
          </button>
        </div>
        <div className="sidebar-foot">
          <div className="sidebar-meta">
            <span>{t('shell.nav.works')}</span>
            <strong>{workCount}</strong>
          </div>
          {!IS_PUBLIC && (
            <div className="sidebar-meta">
              <span>{t('shell.nav.pendingReview')}</span>
              <strong>{pendingReviewItems.length}</strong>
            </div>
          )}
          <LocaleSwitch />
          <button className="btn btn-soft btn-sm" onClick={toggleTheme} title={t('shell.theme.toggle')}>
            <IconSwap iconKey={theme}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={15} />
            </IconSwap>
            <span>{theme === 'dark' ? t('shell.theme.switchToLight') : t('shell.theme.switchToDark')}</span>
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button
            className="icon-btn mobile-menu"
            ref={menuTrigger}
            onClick={() => setMobileOpen(true)}
            aria-label={t('shell.aria.openNav')}
            aria-expanded={mobileOpen}
            aria-controls="site-navigation"
          >
            <Icon name="menu" />
          </button>
          <div className="crumb">
            <span>{t('shell.siteName')}</span>
            <Icon name="right" size={12} />
            <b>{pageTitle}</b>
          </div>
          <div className="top-search">
            <Icon name="search" size={15} />
            <input
              ref={searchRef}
              value={term}
              placeholder={t('shell.search.placeholder')}
              aria-label={t('shell.search.placeholder')}
              onChange={(e) => setTerm(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitSearch()
              }}
            />
            <kbd>/</kbd>
          </div>
          <button
            className="icon-btn mobile-search"
            onClick={() => setSearchOpen(true)}
            aria-label={t('shell.aria.openSearch')}
            aria-expanded={searchOpen}
          >
            <Icon name="search" />
          </button>
          {searchOpen && (
            <div className="mobile-search-bar" ref={mobileSearchRef} role="search">
              <Icon name="search" size={16} />
              <input
                autoFocus
                value={term}
                placeholder={t('shell.search.placeholder')}
                aria-label={t('shell.search.placeholder')}
                onChange={(e) => setTerm(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    submitSearch()
                    setSearchOpen(false)
                  }
                }}
              />
              <button className="icon-btn close-icon-btn is-compact" onClick={() => setSearchOpen(false)} aria-label={t('shell.aria.closeSearch')}>
                <Icon name="close" size={15} />
              </button>
            </div>
          )}
          {adminAuth.isAuthenticated && adminAuth.account && (
            <button
              type="button"
              className="topbar-admin-pill"
              onClick={() => navigate('/admin')}
              onPointerEnter={() => prefetchRoute('/admin')}
              title={`${adminLabel[locale]} · @${adminAuth.account}`}
            >
              {adminAuth.profile?.avatarUrl ? (
                <img src={adminAuth.profile.avatarUrl} alt="" className="topbar-admin-avatar" />
              ) : (
                <Icon name="github" size={14} />
              )}
              <span className="topbar-admin-name">@{adminAuth.account}</span>
              <span className="admin-live-dot" aria-hidden="true" />
            </button>
          )}
          <button
            className="icon-btn topbar-theme-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? t('shell.theme.switchToLight') : t('shell.theme.switchToDark')}
            aria-label={t('shell.theme.toggle')}
          >
            <IconSwap iconKey={theme}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
            </IconSwap>
          </button>
          <button className="icon-btn" onClick={openRandom} title={t('shell.random')} aria-label={t('shell.random')}>
            <Icon name="dice" />
          </button>
          <LocaleSwitch variant="compact" />
          <button
            className="icon-btn"
            onClick={onShowShortcuts}
            title={t('shell.shortcuts.title')}
            aria-label={t('shell.aria.shortcuts')}
          >
            <Icon name="info" />
          </button>
        </header>
        <div ref={mainRef} id="archive-main" className="content" role="main" tabIndex={-1}>
          {route.name !== 'home' && (
            <h1 className="sr-only">
              {t('shell.siteName')} · {pageTitle}
            </h1>
          )}

          <div key={route.name === 'item' || route.name === 'gallery' ? 'gallery' : `${route.name}:${route.param ?? ''}`}
            className="view-stage" data-view={route.name}>
            {children}
          </div>
          <footer className="site-footer">
            <span className="site-footer-copy">{t('shell.footerCopy')}</span>
            {siteFooterLinks(locale).map((link) => (
              <a
                key={link.href}
                className="site-footer-link"
                href={link.href}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
              >
                {link.label}
                <Icon name={link.external ? 'share' : 'mail'} size={12} />
              </a>
            ))}
          </footer>
        </div>
      </div>
      {!IS_PUBLIC && undoVisible && lastDeletion?.length ? (
        <div className="undo-bar" role="status">
          <span>{t('shell.undo.deleted', { count: lastDeletion.length })}</span>
          <button className="btn btn-sm btn-primary" onClick={handleUndo}>
            <Icon name="check" size={13} />
            {t('shell.undo.action')}
          </button>
          <button className="icon-btn close-icon-btn is-compact" onClick={() => setUndoVisible(false)} aria-label={t('shell.aria.close')}>
            <Icon name="close" size={13} />
          </button>
        </div>
      ) : null}

      <nav className="mobile-bottom-nav" aria-label={t('shell.nav.mobileLabel')}>
        {[
          { path: '/', label: t('shell.nav.home'), icon: 'home' },
          { path: '/calendar', label: t('shell.nav.calendar'), icon: 'calendar' },
          { path: '/gallery', label: t('shell.nav.gallery'), icon: 'gallery' },
          { path: '/extras', label: t('shell.page.extras.title'), icon: 'artwork' },
          { path: '/characters', label: t('shell.nav.characters'), icon: 'users' },
        ].map((entry) => {
          const isActive = activePath === entry.path
          return (
            <ArchiveLink
              key={entry.path}
              to={entry.path}
              className={isActive ? 'active' : ''}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <span className="mobile-nav-pill" aria-hidden="true" />
              )}
              <Icon name={entry.icon} size={19} />
              <span>{entry.label}</span>
            </ArchiveLink>
          )
        })}
      </nav>
    </div>
  )
}
