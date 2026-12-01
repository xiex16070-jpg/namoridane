/**
 * 路由与数据静默预取：
 * - 在用户悬停/聚焦导航链接或首页稳定空闲时，提前加载目标页面 JS chunk 与公开 JSON；
 * - 严格去重，遵循 Save-Data 省流量偏好，不抢占首屏带宽。
 */

const prefetchedViews = new Set<string>()
const prefetchedUrls = new Set<string>()

const VIEW_LOADERS: Record<string, () => Promise<unknown>> = {
  '/calendar': () => import('../views/CalendarView'),
  '/gallery': () => import('../views/GalleryView'),
  '/storylines': () => import('../views/StorylineView'),
  '/reader': () => import('../views/ReaderView'),
  '/extras': () => import('../views/ExtrasView'),
  '/relations': () => import('../views/RelationsView'),
  '/characters': () => import('../views/CharactersView'),
  '/search': () => import('../views/SearchView'),
  '/stats': () => import('../views/StatsView'),
  '/about': () => import('../views/AboutView'),
  '/admin': () => import('../views/AdminAccessView'),
}

const LIBRARY_ROUTES = new Set([
  '/calendar',
  '/gallery',
  '/storylines',
  '/reader',
  '/relations',
  '/characters',
  '/search',
  '/stats',
])

function isSaveData(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return Boolean(conn?.saveData || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g')
}

function prefetchJson(relativePath: string) {
  const url = `${import.meta.env.BASE_URL}${relativePath}`
  if (prefetchedUrls.has(url)) return
  prefetchedUrls.add(url)
  void fetch(url, { priority: 'low' } as RequestInit).catch(() => {
    prefetchedUrls.delete(url)
  })
}

export function prefetchRoute(path: string, includeData = true): void {
  if (typeof window === 'undefined' || isSaveData()) return
  const normalized = path.split('?')[0].replace(/\/+$/, '') || '/'
  const loader = VIEW_LOADERS[normalized]
  if (loader && !prefetchedViews.has(normalized)) {
    prefetchedViews.add(normalized)
    void loader().catch(() => {
      prefetchedViews.delete(normalized)
    })
  }
  if (!includeData) return
  if (normalized === '/extras') {
    prefetchJson('data/extras.json')
  } else if (LIBRARY_ROUTES.has(normalized)) {
    prefetchJson('data/index.json')
    prefetchJson('data/catalogue.json')
  }
}

let idleWarmed = false

/** 首屏绘制稳定后低优先级预热高频视图 chunk，让点击跳转近乎零延迟 */
export function warmCommonRoutesOnIdle(): void {
  if (idleWarmed || typeof window === 'undefined' || isSaveData()) return
  idleWarmed = true
  const schedule =
    typeof window.requestIdleCallback === 'function'
      ? (fn: () => void) => window.requestIdleCallback(fn, { timeout: 2600 })
      : (fn: () => void) => window.setTimeout(fn, 1400)
  schedule(() => {
    prefetchRoute('/gallery', false)
    prefetchRoute('/reader', false)
    prefetchRoute('/extras', false)
  })
}
