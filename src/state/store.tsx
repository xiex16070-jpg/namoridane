import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  Character,
  Collection,
  DateOverride,
  DiaryItem,
  DiaryReviewStatus,
  Dimension,
  EffectiveDate,
  ExternalLinkKind,
  ItemAnnotation,
  LibraryIndex,
  ReviewExportFile,
  Storyline,
  StorylineBlock,
  StudyNotes,
  Tag,
  Translation,
  TranslationSlot,
  UserData,
} from '../types'
import { effectiveDate, isValidYmd, publishedDate, suggestedDate } from '../lib/dates'
import { defaultCharacterTags } from '../lib/constants'
import { currentPath, navigate, useRoute } from '../lib/router'
import { translationPart } from '../lib/translation-part.mjs'
import { embeddedLanding, embeddedPicks, loadDailyPicks, loadLanding, randomPublishedPick, type DailyPick, type LandingSummary } from '../lib/landing'
import { IS_PUBLIC } from '../lib/appMode'
import {
  THEME_KEY,
  downloadJson,
  downloadText,
  emptyAnnotation,
  emptyUserData,
  loadCorruptBackup,
  loadLocalUserData,
  loadSeedUserData,
  mergeUserData,
  normalizeUserData,
  normalizeTranslation,
  saveLocalUserData,
  type StorageIssue,
} from '../lib/storage'
import { uid } from '../lib/utils'
import { translate } from '../i18n/core'
import { useI18n } from '../i18n'
import { useAdminAuth } from './adminAuth'
import { localizeCatalogue } from '../data/catalogue-locales'
import type { CropParams } from '../types'

type Theme = 'light' | 'dark'
type Tone = 'default' | 'success' | 'error'

interface Toast {
  id: string
  text: string
  tone: Tone
}

/** 角色缩略图统一取值：只来自图鉴封面（coverItemId + coverCrop），各处共用同一张图与同一构图 */
export interface CharacterCoverView {
  src: string
  objectPosition: string
  transformOrigin: string
  transform?: string
}

interface StoreValue {
  landing: LandingSummary | null
  dailyPicks: DailyPick[] | null
  workCount: number
  hasGalleryText: boolean
  galleryTextError: string | null
  setGalleryTextNeeded: (needed: boolean) => void
  retryGalleryText: () => void
  ensureTranslation: (itemId: string) => void
  openRandom: () => void
  index: LibraryIndex | null
  items: DiaryItem[]
  allItems: DiaryItem[]
  excludedItems: DiaryItem[]
  deletedItems: DiaryItem[]
  lastDeletion: string[] | null
  confirmedDiaryItems: DiaryItem[]
  pendingReviewItems: DiaryItem[]
  itemMap: Map<string, DiaryItem>
  loading: boolean
  /** 索引与仓库种子均已加载完成；日历等首屏定位据此等待日期就绪 */
  seedReady: boolean
  error: string | null
  data: UserData
  annotations: Record<string, ItemAnnotation>
  tags: Tag[]
  tagMap: Map<string, Tag>
  tagUsage: Record<string, number>
  dimensions: Dimension[]
  collections: Collection[]
  characters: Character[]
  characterCovers: Map<string, CharacterCoverView>
  storylines: Storyline[]
  years: string[]
  theme: Theme
  toasts: Toast[]
  /** 本地存储异常：配额不足 / 缓存损坏 / 存储不可用；界面据此常驻提示 */
  storageIssue: StorageIssue | null
  notify: (text: string, tone?: Tone) => void
  dismissToast: (id: string) => void
  toggleTheme: () => void
  retryStorageSave: () => boolean
  exportLocalData: () => void
  exportCorruptBackup: () => void
  getDate: (item: DiaryItem) => EffectiveDate
  getAnnotation: (id: string) => ItemAnnotation | undefined
  setItemTags: (id: string, tagIds: string[]) => void
  toggleTagOnItem: (id: string, tagId: string) => void
  toggleFavorite: (ids: string[]) => void
  setFavorite: (ids: string[], value: boolean) => void
  setExcluded: (ids: string[], value: boolean) => void
  setReviewStatus: (ids: string[], status: DiaryReviewStatus) => void
  setNote: (id: string, note: string) => void
  setItemLink: (id: string, kind: ExternalLinkKind, url: string) => void
  setStudy: (id: string, patch: Partial<StudyNotes>) => void
  setCrop: (id: string, crop: CropParams) => void
  setDateOverride: (id: string, date: DateOverride | null) => void
  confirmDate: (ids: string[], kind: 'published' | 'suggested') => void
  setManualDate: (id: string, year: number, month: number, day: number) => void
  addTag: (name: string, dimensionId: string, color: string) => Tag
  addCharacterPresets: () => void
  addCharacter: (name: string, color: string) => Tag
  updateCharacter: (id: string, patch: Partial<Omit<Character, 'id' | 'createdAt'>>) => void
  setTranslation: (id: string, translation: Translation | null) => void
  deleteItems: (ids: string[]) => void
  restoreDeleted: (ids: string[]) => void
  clearDeletedRecords: (ids: string[]) => void
  undoDelete: () => void
  importTranslations: (
    rows: { id: string; source: string; sourceDraft?: string; slots: TranslationSlot[] }[],
  ) => number
  addStoryline: (title?: string, itemIds?: string[]) => Storyline
  updateStoryline: (
    id: string,
    patch: Partial<Pick<Storyline, 'title' | 'description' | 'coverItemId' | 'tags' | 'published'>>,
  ) => void
  deleteStoryline: (id: string) => void
  addToStoryline: (id: string, itemIds: string[]) => void
  removeStorylineBlock: (id: string, blockId: string) => void
  reorderStorylineBlocks: (id: string, blocks: StorylineBlock[]) => void
  addStorylineNote: (id: string, text: string, afterBlockId?: string) => void
  updateTag: (id: string, patch: Partial<Pick<Tag, 'name' | 'color' | 'dimensionId'>>) => void
  deleteTag: (id: string) => void
  addTagToItems: (ids: string[], tagId: string) => void
  removeTagFromItems: (ids: string[], tagId: string) => void
  addDimension: (name: string) => Dimension
  renameDimension: (id: string, name: string) => void
  deleteDimension: (id: string) => void
  addCollection: (name: string, description?: string) => Collection
  updateCollection: (id: string, patch: Partial<Pick<Collection, 'name' | 'description' | 'coverItemId'>>) => void
  deleteCollection: (id: string) => void
  addToCollection: (collectionId: string, itemIds: string[]) => void
  removeFromCollection: (collectionId: string, itemIds: string[]) => void
  reorderCollection: (collectionId: string, itemIds: string[]) => void
  importData: (raw: unknown, mode: 'merge' | 'replace') => void
  importReview: (file: ReviewExportFile) => number
  loadSeed: () => Promise<void>
  resetData: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore 必须在 StoreProvider 内使用')
  return ctx
}

function currentTheme(): Theme {
  const stored = localStorage.getItem(THEME_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  return 'light'
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { locale } = useI18n()
  const { liveOverlay } = useAdminAuth()
  const [index, setIndex] = useState<LibraryIndex | null>(null)
  const [libraryLoading, setLoading] = useState(true)
  const route = useRoute()
  const standalone = IS_PUBLIC && !index && (route.name === 'home' || route.name === 'extras' || route.name === 'admin')
  const showHome = standalone && route.name === 'home'
  const month = new Date().getMonth() + 1
  const [landing, setLanding] = useState<LandingSummary | null>(() => showHome ? embeddedLanding() : null)
  const [monthData, setMonthData] = useState<{ month: number; picks: DailyPick[] } | null>(() => {
    const picks = showHome ? embeddedPicks(month) : null
    return picks ? { month, picks } : null
  })
  const [landingError, setLandingError] = useState<string | null>(null)
  const dailyPicks = monthData?.month === month ? monthData.picks : null
  const [galleryTextNeeded, setGalleryTextNeeded] = useState(false)
  const [textAttempt, setTextAttempt] = useState(0)
  const retryGalleryText = useCallback(() => setTextAttempt((attempt) => attempt + 1), [])
  const galleryTextRequested = IS_PUBLIC && route.name === 'gallery' && galleryTextNeeded
  const requiredPart = galleryTextRequested ? 'all' : IS_PUBLIC ? translationPart(route.name, route.param) : ''
  const [translations, setTranslations] = useState<{ parts: string[]; records: Record<string, Translation> }>({
    parts: [], records: {},
  })
  const loadingPartsRef = useRef(new Set<string>())
  const ensureTranslation = useCallback((itemId: string) => {
    if (!IS_PUBLIC || !itemId) return
    const part = translationPart('item', itemId)
    if (!part || loadingPartsRef.current.has(part)) return
    loadingPartsRef.current.add(part)
    fetch(`${import.meta.env.BASE_URL}data/translations/${part}.json`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json: Record<string, unknown>) => {
        const records: Record<string, Translation> = {}
        for (const [id, raw] of Object.entries(json)) {
          const translation = normalizeTranslation(raw)
          if (translation) records[id] = translation
        }
        setTranslations((prev) =>
          prev.parts.includes('all') || prev.parts.includes(part)
            ? prev
            : { parts: [...prev.parts, part], records: { ...prev.records, ...records } },
        )
      })
      .catch(() => {
        loadingPartsRef.current.delete(part)
      })
  }, [])
  const [translationError, setTranslationError] = useState<{ part: string; message: string } | null>(null)
  const missingPart = requiredPart && !translations.parts.includes('all') && !translations.parts.includes(requiredPart)
  const hasGalleryText = !IS_PUBLIC || translations.parts.includes('all')
  const galleryTextError = galleryTextRequested && translationError?.part === 'all' ? translationError.message : null
  const onlineAdmin = IS_PUBLIC && route.name === 'admin'
  const loading = !onlineAdmin && (standalone ? !landing || (showHome && !dailyPicks) : libraryLoading || (Boolean(missingPart) && !galleryTextRequested))
  const [seedReady, setSeedReady] = useState(false)
  const [libraryError, setError] = useState<string | null>(null)
  const error = onlineAdmin ? null : standalone ? landingError : libraryError ?? (!galleryTextRequested && translationError?.part === requiredPart ? translationError.message : null)
  // 只读一次本地缓存：同时拿到数据与加载状态，避免损坏/禁用时无声重置
  const [initialLoad] = useState(loadLocalUserData)
  const [baseData, setData] = useState<UserData>(() => initialLoad.data ?? emptyUserData())
  const data = useMemo(() => {
    if (!IS_PUBLIC) return baseData
    const hasShards = translations.parts.length > 0
    if (!hasShards && !liveOverlay) return baseData
    const items = { ...baseData.items }
    if (hasShards) {
      for (const [id, translation] of Object.entries(translations.records)) {
        if (items[id]) items[id] = { ...items[id], translation }
      }
    }
    let storylines = baseData.storylines
    let characters = baseData.characters
    if (liveOverlay) {
      if (liveOverlay.translations) {
        for (const [id, raw] of Object.entries(liveOverlay.translations)) {
          const translation = normalizeTranslation(raw)
          if (translation && items[id]) {
            items[id] = { ...items[id], translation, hasTranslation: true }
          }
        }
      }
      if (liveOverlay.dateFixes) {
        for (const [id, fix] of Object.entries(liveOverlay.dateFixes)) {
          if (items[id] && fix) items[id] = { ...items[id], date: fix }
        }
      }
      if (liveOverlay.itemTags) {
        for (const [id, extraTags] of Object.entries(liveOverlay.itemTags)) {
          if (items[id] && Array.isArray(extraTags)) {
            items[id] = { ...items[id], tags: [...new Set([...items[id].tags, ...extraTags])] }
          }
        }
      }
      if (Array.isArray(liveOverlay.storylines) && liveOverlay.storylines.length) {
        const byId = new Map(storylines.map((s) => [s.id, s]))
        for (const story of liveOverlay.storylines) {
          if (story?.published) byId.set(story.id, story)
        }
        storylines = [...byId.values()]
      }
      if (liveOverlay.characters) {
        characters = characters.map((char) => {
          const patch = liveOverlay.characters?.[char.id]
          if (!patch) return char
          return {
            ...char,
            profile: {
              cv: patch.cv ?? char.profile?.cv ?? '',
              role: patch.role ?? char.profile?.role ?? '',
              traits: patch.traits ?? char.profile?.traits ?? '',
            },
          }
        })
      }
    }
    return { ...baseData, items, storylines, characters }
  }, [baseData, translations, liveOverlay])
  const [storageIssue, setStorageIssue] = useState<StorageIssue | null>(initialLoad.issue)
  const [lastDeletion, setLastDeletion] = useState<string[] | null>(null)
  const [theme, setTheme] = useState<Theme>(currentTheme)
  const [toasts, setToasts] = useState<Toast[]>([])
  // 缓存损坏或存储不可用时先不改写本地数据，等用户明确操作后再恢复自动保存
  const storageBlockedRef = useRef(initialLoad.issue === 'corrupt' || initialLoad.issue === 'unavailable')

  const persist = useCallback((next: UserData): boolean => {
    const result = saveLocalUserData(next)
    if (result.ok) {
      setStorageIssue((prev) => (prev ? null : prev))
      return true
    }
    setStorageIssue(result.reason)
    return false
  }, [])

  const markStorageWritable = useCallback(() => {
    storageBlockedRef.current = false
  }, [])

  useEffect(() => {
    if (!standalone) return
    let active = true
    setLandingError(null)
    Promise.all([loadLanding(), showHome ? loadDailyPicks(month) : null])
      .then(([summary, picks]) => {
        if (!active) return
        setLanding(summary)
        if (picks) setMonthData({ month, picks })
      })
      .catch((err: Error) => { if (active) setLandingError(err.message) })
    return () => { active = false }
  }, [standalone, showHome, month])

  useEffect(() => {
    if (!missingPart) return
    const controller = new AbortController()
    setTranslationError(null)
    fetch(`${import.meta.env.BASE_URL}data/translations/${requiredPart}.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const json: Record<string, unknown> = await response.json()
        if (controller.signal.aborted) return
        const records: Record<string, Translation> = {}
        for (const [id, raw] of Object.entries(json)) {
          const translation = normalizeTranslation(raw)
          if (translation) records[id] = translation
        }
        setTranslations((prev) => requiredPart === 'all'
          ? { parts: ['all'], records }
          : { parts: [...prev.parts, requiredPart], records: { ...prev.records, ...records } })
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) setTranslationError({ part: requiredPart, message: err.message })
      })
    return () => controller.abort()
  }, [missingPart, requiredPart, textAttempt])

  // 并行加载索引与公开种子：避免公开站首屏在 seed 返回前出现空标注与角色头像二次切换闪屏
  useEffect(() => {
    if (standalone || index) return
    setError(null)
    const controller = new AbortController()
    const indexPromise = fetch(`${import.meta.env.BASE_URL}data/index.json`, {
      signal: controller.signal,
    }).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json() as Promise<LibraryIndex>
    })
    const seedPromise = loadSeedUserData(controller.signal, IS_PUBLIC ? 'catalogue' : 'userdata.seed')

    Promise.all([indexPromise, seedPromise])
      .then(([json, seed]) => {
        if (controller.signal.aborted) return
        if (IS_PUBLIC && !seed) throw new Error('Unable to load published diary annotations')
        setIndex(json)
        setData((prev) => {
          let next = prev
          // 标注与数据集版本绑定：版本不一致时整份作废，避免出现指向不存在图片的死记录
          if (json.datasetId && prev.datasetId !== json.datasetId) {
            next = emptyUserData(true, json.datasetId)
          }
          // 若当前无条目数据且种子可用，直接在首屏一次性水合完整种子
          if (json.datasetId && seed) {
            const hasContent =
              seed.tags.length > 0 || seed.collections.length > 0 || Object.keys(seed.items).length > 0
            if (hasContent && Object.keys(next.items).length === 0) {
              next = { ...seed, datasetId: json.datasetId }
            }
          }
          return next
        })
        setSeedReady(true)
        setLoading(false)
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return
        setError(err.message)
        setLoading(false)
        setSeedReady(true)
      })
    return () => controller.abort()
  }, [standalone, index])

  // 自动保存（防抖）；缓存损坏时暂停，避免把旧数据直接覆盖掉
  useEffect(() => {
    if (IS_PUBLIC || storageBlockedRef.current) return
    const timer = setTimeout(() => persist(data), 250)
    return () => clearTimeout(timer)
  }, [data, persist])

  const themeInitializedRef = useRef(false)

  useEffect(() => {
    const applyTheme = () => {
      document.documentElement.dataset.theme = theme
      localStorage.setItem(THEME_KEY, theme)
      document
        .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
        ?.setAttribute('content', theme === 'dark' ? '#161314' : '#fbf8f4')
    }

    if (!themeInitializedRef.current) {
      themeInitializedRef.current = true
      applyTheme()
      return
    }

    // Jakub better-motion：切换亮暗色瞬间屏蔽全局 CSS 过渡，避免各元素不同步变色产生拖影
    const style = document.createElement('style')
    style.appendChild(document.createTextNode('*,*::before,*::after{transition:none !important}'))
    document.head.appendChild(style)
    applyTheme()
    void document.body.offsetHeight
    let raf1 = 0
    let raf2 = 0
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => style.remove())
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      style.remove()
    }
  }, [theme])

  const notify = useCallback((text: string, tone: Tone = 'default') => {
    const id = uid('t')
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2800)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const mutate = useCallback(
    (fn: (prev: UserData) => UserData) => {
      // 用户主动修改后才允许恢复自动保存，避免加载阶段覆盖损坏的原始缓存
      markStorageWritable()
      setData((prev) => ({ ...fn(prev), updatedAt: new Date().toISOString() }))
    },
    [markStorageWritable],
  )

  const patchItem = useCallback(
    (id: string, updater: (ann: ItemAnnotation) => ItemAnnotation) => {
      mutate((prev) => {
        const current = prev.items[id] ?? emptyAnnotation()
        return {
          ...prev,
          items: {
            ...prev.items,
            [id]: { ...updater(current), updatedAt: new Date().toISOString() },
          },
        }
      })
    },
    [mutate],
  )

  const batchPatch = useCallback(
    (ids: string[], updater: (ann: ItemAnnotation) => ItemAnnotation) => {
      mutate((prev) => {
        const now = new Date().toISOString()
        const items = { ...prev.items }
        for (const id of ids) {
          const current = items[id] ?? emptyAnnotation()
          items[id] = { ...updater(current), updatedAt: now }
        }
        return { ...prev, items }
      })
    },
    [mutate],
  )

  const allItems = useMemo(() => index?.items ?? [], [index])
  const items = useMemo(
    () => allItems.filter((item) => !data.items[item.id]?.excluded && !data.items[item.id]?.deleted),
    [allItems, data.items],
  )
  const excludedItems = useMemo(
    () => allItems.filter((item) => data.items[item.id]?.excluded && !data.items[item.id]?.deleted),
    [allItems, data.items],
  )
  const deletedItems = useMemo(
    () => allItems.filter((item) => data.items[item.id]?.deleted),
    [allItems, data.items],
  )
  const workCount = standalone ? landing?.count ?? 0 : items.length
  const openRandom = useCallback(() => {
    if (items.length) {
      navigate(`/item/${items[Math.floor(Math.random() * items.length)].id}`)
    } else if (landing) {
      const from = currentPath()
      void randomPublishedPick(landing).then((pick) => {
        if (pick && currentPath() === from) navigate(`/item/${pick.id}`)
      }).catch(() => notify(translate('shell.error.boundaryTitle'), 'error'))
    }
  }, [items, landing, notify])
  const confirmedDiaryItems = useMemo(
    () =>
      allItems.filter(
        (item) => data.items[item.id]?.reviewed && !data.items[item.id]?.excluded && !data.items[item.id]?.deleted,
      ),
    [allItems, data.items],
  )
  const pendingReviewItems = useMemo(
    () =>
      allItems.filter(
        (item) => !data.items[item.id]?.reviewed && !data.items[item.id]?.excluded && !data.items[item.id]?.deleted,
      ),
    [allItems, data.items],
  )

  const itemMap = useMemo(() => {
    const map = new Map<string, DiaryItem>()
    for (const item of allItems) map.set(item.id, item)
    return map
  }, [allItems])

  // 统一角色缩略图：只认图鉴封面与裁切；没有设置封面时由调用方显示占位，不回落到头像或其他图片
  const characterCovers = useMemo(() => {
    const covers = new Map<string, CharacterCoverView>()
    for (const character of data.characters) {
      if (!character.coverItemId) continue
      // 允许使用排除区或已删除记录里的作品作封面，避免封面因审核状态变化而悄悄失效
      const coverItem = itemMap.get(character.coverItemId)
      if (!coverItem) continue
      const crop = character.coverCrop
      const x = Math.min(100, Math.max(0, crop?.x ?? 50))
      const y = Math.min(100, Math.max(0, crop?.y ?? 50))
      const zoom = Math.min(4, Math.max(1, crop?.zoom ?? 1))
      covers.set(character.id, {
        src: `${import.meta.env.BASE_URL}${coverItem.thumb}`,
        objectPosition: `${x}% ${y}%`,
        transformOrigin: `${x}% ${y}%`,
        transform: zoom !== 1 ? `scale(${zoom})` : undefined,
      })
    }
    return covers
  }, [data.characters, itemMap])

  const years = useMemo(() => {
    if (!index) return []
    return Object.keys(index.years).sort()
  }, [index])

  const catalogue = useMemo(() => localizeCatalogue(data, IS_PUBLIC ? locale : 'zh'), [data, locale])
  const tagMap = useMemo(() => new Map(catalogue.tags.map((tag) => [tag.id, tag])), [catalogue.tags])

  const tagUsage = useMemo(() => {
    const usage: Record<string, number> = {}
    for (const ann of Object.values(data.items)) {
      if (ann.excluded) continue
      for (const tagId of ann.tags) usage[tagId] = (usage[tagId] ?? 0) + 1
    }
    return usage
  }, [data.items])

  const getAnnotation = useCallback((id: string) => data.items[id], [data.items])
  const getDate = useCallback((item: DiaryItem) => effectiveDate(item, data.items[item.id]), [data.items])

  const setItemTags = useCallback(
    (id: string, tagIds: string[]) => patchItem(id, (a) => ({ ...a, tags: [...new Set(tagIds)] })),
    [patchItem],
  )

  const toggleTagOnItem = useCallback(
    (id: string, tagId: string) =>
      patchItem(id, (a) => ({
        ...a,
        tags: a.tags.includes(tagId) ? a.tags.filter((t) => t !== tagId) : [...a.tags, tagId],
      })),
    [patchItem],
  )

  const setFavorite = useCallback(
    (ids: string[], value: boolean) => batchPatch(ids, (a) => ({ ...a, favorite: value })),
    [batchPatch],
  )

  const setReviewStatus = useCallback(
    (ids: string[], status: DiaryReviewStatus) =>
      batchPatch(ids, (a) => ({
        ...a,
        reviewed: status !== 'pending',
        excluded: status === 'not_diary',
      })),
    [batchPatch],
  )

  const setExcluded = useCallback(
    (ids: string[], value: boolean) => setReviewStatus(ids, value ? 'not_diary' : 'diary'),
    [setReviewStatus],
  )

  const toggleFavorite = useCallback(
    (ids: string[]) =>
      batchPatch(ids, (a) => ({ ...a, favorite: !a.favorite })),
    [batchPatch],
  )

  const setNote = useCallback(
    (id: string, note: string) => patchItem(id, (a) => ({ ...a, note })),
    [patchItem],
  )

  const setItemLink = useCallback(
    (id: string, kind: ExternalLinkKind, url: string) =>
      patchItem(id, (a) => {
        const next = { ...a }
        const value = url.trim()
        if (value) next[kind] = value
        else delete next[kind]
        return next
      }),
    [patchItem],
  )

  const setStudy = useCallback(
    (id: string, patch: Partial<StudyNotes>) =>
      patchItem(id, (a) => ({
        ...a,
        study: {
          composition: '',
          palette: '',
          linework: '',
          expression: '',
          memo: '',
          ...(a.study ?? {}),
          ...patch,
        },
      })),
    [patchItem],
  )

  const setCrop = useCallback(
    (id: string, crop: CropParams) => patchItem(id, (a) => ({ ...a, crop })),
    [patchItem],
  )

  const setDateOverride = useCallback(
    (id: string, date: DateOverride | null) =>
      patchItem(id, (a) => {
        const next = { ...a }
        if (date) next.date = date
        else delete next.date
        return next
      }),
    [patchItem],
  )

  const confirmDate = useCallback(
    (ids: string[], kind: 'published' | 'suggested') => {
      mutate((prev) => {
        const items = { ...prev.items }
        const now = new Date().toISOString()
        for (const id of ids) {
          const item = itemMap.get(id)
          if (!item) continue
          const current = items[id] ?? emptyAnnotation()
          const date = kind === 'published' ? publishedDate(item) : { ...suggestedDate(item), confirmed: true }
          items[id] = { ...current, date, updatedAt: now }
        }
        return { ...prev, items }
      })
    },
    [itemMap, mutate],
  )

  const setManualDate = useCallback(
    (id: string, year: number, month: number, day: number) => {
      if (!isValidYmd(year, month, day)) return
      patchItem(id, (a) => ({
        ...a,
        date: { year, month, day, confirmed: true, source: 'manual' },
      }))
    },
    [patchItem],
  )

  const addTag = useCallback(
    (name: string, dimensionId: string, color: string) => {
      const tag: Tag = {
        id: uid('tag_'),
        name: name.trim(),
        dimensionId,
        color,
        createdAt: new Date().toISOString(),
      }
      mutate((prev) => ({ ...prev, tags: [...prev.tags, tag] }))
      return tag
    },
    [mutate],
  )

  const addCharacterPresets = useCallback(() => {
    mutate((prev) => {
      const existing = new Set(
        prev.tags.filter((tag) => tag.dimensionId === 'character').map((tag) => tag.name),
      )
      const additions = defaultCharacterTags().filter((tag) => !existing.has(tag.name))
      return additions.length ? { ...prev, tags: [...prev.tags, ...additions] } : prev
    })
  }, [mutate])

  const addCharacter = useCallback(
    (name: string, color: string) => {
      const tag: Tag = {
        id: uid('tag_'),
        name: name.trim() || translate('lib.newCharacter'),
        dimensionId: 'character',
        color,
        createdAt: new Date().toISOString(),
      }
      const character: Character = { id: tag.id, createdAt: new Date().toISOString() }
      mutate((prev) => ({ ...prev, tags: [...prev.tags, tag], characters: [...prev.characters, character] }))
      return tag
    },
    [mutate],
  )

  const updateCharacter = useCallback(
    (id: string, patch: Partial<Omit<Character, 'id' | 'createdAt'>>) => {
      mutate((prev) => {
        const exists = prev.characters.some((c) => c.id === id)
        if (!exists) {
          const character: Character = { id, createdAt: new Date().toISOString(), ...patch }
          return { ...prev, characters: [...prev.characters, character] }
        }
        return {
          ...prev,
          characters: prev.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }
      })
    },
    [mutate],
  )

  const updateTag = useCallback(
    (id: string, patch: Partial<Pick<Tag, 'name' | 'color' | 'dimensionId'>>) => {
      mutate((prev) => ({
        ...prev,
        tags: prev.tags.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }))
    },
    [mutate],
  )

  const deleteTag = useCallback(
    (id: string) => {
      mutate((prev) => {
        const items: Record<string, ItemAnnotation> = {}
        for (const [key, ann] of Object.entries(prev.items)) {
          items[key] = ann.tags.includes(id) ? { ...ann, tags: ann.tags.filter((t) => t !== id) } : ann
        }
        return {
          ...prev,
          tags: prev.tags.filter((t) => t.id !== id),
          characters: prev.characters.filter((c) => c.id !== id),
          items,
        }
      })
    },
    [mutate],
  )

  const setTranslation = useCallback(
    (id: string, translation: Translation | null) =>
      patchItem(id, (a) => {
        const next = { ...a }
        if (translation) next.translation = { ...translation, updatedAt: new Date().toISOString() }
        else delete next.translation
        return next
      }),
    [patchItem],
  )

  /** 删除：立即从所有视图隐藏，等待本地清理原图 */
  const deleteItems = useCallback(
    (ids: string[]) => {
      const now = new Date().toISOString()
      mutate((prev) => {
        const items = { ...prev.items }
        for (const id of ids) {
          const current = items[id] ?? emptyAnnotation()
          items[id] = { ...current, deleted: true, deletedAt: now, updatedAt: now }
        }
        return { ...prev, items }
      })
      setLastDeletion(ids)
    },
    [mutate],
  )

  const restoreDeleted = useCallback(
    (ids: string[]) => {
      mutate((prev) => {
        const items = { ...prev.items }
        for (const id of ids) {
          const current = items[id]
          if (!current) continue
          const next = { ...current, deleted: false, updatedAt: new Date().toISOString() }
          delete next.deletedAt
          items[id] = next
        }
        return { ...prev, items }
      })
      setLastDeletion(null)
    },
    [mutate],
  )

  /** 原图彻底清理后，移除悬浮的标注记录，避免指向不存在文件 */
  const clearDeletedRecords = useCallback(
    (ids: string[]) => {
      mutate((prev) => {
        const items = { ...prev.items }
        for (const id of ids) delete items[id]
        return { ...prev, items }
      })
      setLastDeletion(null)
    },
    [mutate],
  )

  const undoDelete = useCallback(() => {
    if (lastDeletion) restoreDeleted(lastDeletion)
  }, [lastDeletion, restoreDeleted])

  /** 批量回填翻译（CSV / JSON），只更新翻译字段，保留标签、日期等标注 */
  const importTranslations = useCallback(
    (rows: { id: string; source: string; sourceDraft?: string; slots: TranslationSlot[] }[]) => {
      const valid = rows.filter((row) => itemMap.has(row.id))
      mutate((prev) => {
        const items = { ...prev.items }
        const now = new Date().toISOString()
        for (const row of valid) {
          const slots = row.slots
            .filter((s) => s && typeof s.lang === 'string')
            .map((s) => ({ lang: s.lang, label: s.label || s.lang, text: s.text || '' }))
          if (!row.source && !row.sourceDraft && !slots.some((s) => s.text.trim())) continue
          const current = items[row.id] ?? emptyAnnotation()
          items[row.id] = {
            ...current,
            translation: {
              source: row.source || '',
              sourceDraft: row.sourceDraft,
              slots,
              updatedAt: now,
            },
            updatedAt: now,
          }
        }
        return { ...prev, items }
      })
      return valid.length
    },
    [itemMap, mutate],
  )

  const addTagToItems = useCallback(
    (ids: string[], tagId: string) =>
      batchPatch(ids, (a) => ({ ...a, tags: a.tags.includes(tagId) ? a.tags : [...a.tags, tagId] })),
    [batchPatch],
  )

  const removeTagFromItems = useCallback(
    (ids: string[], tagId: string) =>
      batchPatch(ids, (a) => ({ ...a, tags: a.tags.filter((t) => t !== tagId) })),
    [batchPatch],
  )

  const addDimension = useCallback(
    (name: string) => {
      const dimension: Dimension = {
        id: uid('dim_'),
        name: name.trim(),
        order: Date.now(),
      }
      mutate((prev) => ({ ...prev, dimensions: [...prev.dimensions, dimension] }))
      return dimension
    },
    [mutate],
  )

  const renameDimension = useCallback(
    (id: string, name: string) => {
      mutate((prev) => ({
        ...prev,
        dimensions: prev.dimensions.map((d) => (d.id === id ? { ...d, name } : d)),
      }))
    },
    [mutate],
  )

  const deleteDimension = useCallback(
    (id: string) => {
      mutate((prev) => {
        const fallback = prev.dimensions.find((d) => d.id === 'custom')?.id ?? 'custom'
        return {
          ...prev,
          dimensions: prev.dimensions.filter((d) => d.id !== id),
          tags: prev.tags.map((t) => (t.dimensionId === id ? { ...t, dimensionId: fallback } : t)),
        }
      })
    },
    [mutate],
  )

  const addCollection = useCallback(
    (name: string, description = '') => {
      const now = new Date().toISOString()
      const collection: Collection = {
        id: uid('col_'),
        name: name.trim() || translate('lib.newCollection'),
        description,
        itemIds: [],
        createdAt: now,
        updatedAt: now,
      }
      mutate((prev) => ({ ...prev, collections: [...prev.collections, collection] }))
      return collection
    },
    [mutate],
  )

  const updateCollection = useCallback(
    (id: string, patch: Partial<Pick<Collection, 'name' | 'description' | 'coverItemId'>>) => {
      mutate((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c,
        ),
      }))
    },
    [mutate],
  )

  const deleteCollection = useCallback(
    (id: string) => {
      mutate((prev) => ({ ...prev, collections: prev.collections.filter((c) => c.id !== id) }))
    },
    [mutate],
  )

  const addToCollection = useCallback(
    (collectionId: string, itemIds: string[]) => {
      mutate((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === collectionId
            ? {
                ...c,
                itemIds: [...new Set([...c.itemIds, ...itemIds])],
                updatedAt: new Date().toISOString(),
              }
            : c,
        ),
      }))
    },
    [mutate],
  )

  const removeFromCollection = useCallback(
    (collectionId: string, itemIds: string[]) => {
      const set = new Set(itemIds)
      mutate((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === collectionId
            ? { ...c, itemIds: c.itemIds.filter((id) => !set.has(id)), updatedAt: new Date().toISOString() }
            : c,
        ),
      }))
    },
    [mutate],
  )

  const reorderCollection = useCallback(
    (collectionId: string, itemIds: string[]) => {
      mutate((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === collectionId ? { ...c, itemIds, updatedAt: new Date().toISOString() } : c,
        ),
      }))
    },
    [mutate],
  )

  const addStoryline = useCallback(
    (title = translate('lib.newStoryline'), itemIds: string[] = []) => {
      const now = new Date().toISOString()
      const storyline: Storyline = {
        id: uid('story_'),
        title: title.trim() || translate('lib.newStoryline'),
        description: '',
        blocks: itemIds.map((itemId) => ({ id: uid('block_'), type: 'image' as const, itemId })),
        tags: [],
        createdAt: now,
        updatedAt: now,
      }
      mutate((prev) => ({ ...prev, storylines: [...prev.storylines, storyline] }))
      return storyline
    },
    [mutate],
  )

  const updateStoryline = useCallback(
    (id: string, patch: Partial<Pick<Storyline, 'title' | 'description' | 'coverItemId' | 'tags' | 'published'>>) => {
      mutate((prev) => ({
        ...prev,
        storylines: prev.storylines.map((s) =>
          s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s,
        ),
      }))
    },
    [mutate],
  )

  const deleteStoryline = useCallback(
    (id: string) => {
      mutate((prev) => ({ ...prev, storylines: prev.storylines.filter((s) => s.id !== id) }))
    },
    [mutate],
  )

  const addToStoryline = useCallback(
    (id: string, itemIds: string[]) => {
      mutate((prev) => ({
        ...prev,
        storylines: prev.storylines.map((s) => {
          if (s.id !== id) return s
          const existing = new Set(s.blocks.filter((b) => b.type === 'image').map((b) => b.itemId))
          const additions = itemIds.filter((itemId) => !existing.has(itemId)).map((itemId) => ({
            id: uid('block_'),
            type: 'image' as const,
            itemId,
          }))
          return {
            ...s,
            blocks: [...s.blocks, ...additions],
            coverItemId: s.coverItemId ?? additions[0]?.itemId ?? s.blocks.find((b) => b.type === 'image')?.itemId,
            updatedAt: new Date().toISOString(),
          }
        }),
      }))
    },
    [mutate],
  )

  const removeStorylineBlock = useCallback(
    (id: string, blockId: string) => {
      mutate((prev) => ({
        ...prev,
        storylines: prev.storylines.map((s) =>
          s.id === id ? { ...s, blocks: s.blocks.filter((b) => b.id !== blockId), updatedAt: new Date().toISOString() } : s,
        ),
      }))
    },
    [mutate],
  )

  const reorderStorylineBlocks = useCallback(
    (id: string, blocks: StorylineBlock[]) => {
      mutate((prev) => ({
        ...prev,
        storylines: prev.storylines.map((s) => (s.id === id ? { ...s, blocks, updatedAt: new Date().toISOString() } : s)),
      }))
    },
    [mutate],
  )

  const addStorylineNote = useCallback(
    (id: string, text: string, afterBlockId?: string) => {
      mutate((prev) => ({
        ...prev,
        storylines: prev.storylines.map((s) => {
          if (s.id !== id) return s
          const block: StorylineBlock = { id: uid('block_'), type: 'note', text }
          const at = afterBlockId ? s.blocks.findIndex((b) => b.id === afterBlockId) : -1
          const blocks = [...s.blocks]
          if (at >= 0) blocks.splice(at + 1, 0, block)
          else blocks.push(block)
          return { ...s, blocks, updatedAt: new Date().toISOString() }
        }),
      }))
    },
    [mutate],
  )

  const importData = useCallback(
    (raw: unknown, mode: 'merge' | 'replace') => {
      const incoming = normalizeUserData(raw)
      markStorageWritable()
      setData((prev) => (mode === 'merge' ? mergeUserData(prev, incoming) : incoming))
    },
    [markStorageWritable],
  )

  const importReview = useCallback(
    (file: ReviewExportFile) => {
      const rows = file.items.filter((row) => itemMap.has(row.id))
      mutate((prev) => {
        const items = { ...prev.items }
        const now = new Date().toISOString()
        for (const row of rows) {
          const current = items[row.id] ?? emptyAnnotation()
          const annotation: ItemAnnotation = {
            ...current,
            reviewed: row.status !== 'pending',
            excluded: row.status === 'not_diary',
            updatedAt: now,
          }
          if (row.dateConfirmed) {
            const [year, month, day] = row.diaryDate.split('-').map(Number)
            if (isValidYmd(year, month, day)) {
              annotation.date = {
                year,
                month,
                day,
                confirmed: true,
                source: row.dateSource,
              }
            }
          }
          items[row.id] = annotation
        }
        return { ...prev, items }
      })
      return rows.length
    },
    [itemMap, mutate],
  )

  const loadSeed = useCallback(async () => {
    const seed = await loadSeedUserData()
    if (!seed) {
      notify(translate('lib.seedNotFound'), 'error')
      return
    }
    markStorageWritable()
    setData((prev) => mergeUserData(prev, { ...seed, datasetId: index?.datasetId ?? prev.datasetId }))
    notify(translate('lib.seedMerged'), 'success')
  }, [index?.datasetId, markStorageWritable, notify])

  const resetData = useCallback(() => {
    markStorageWritable()
    setData(emptyUserData(false, index?.datasetId))
    notify(translate('lib.annotationsCleared'), 'success')
  }, [index?.datasetId, markStorageWritable, notify])

  /** 立即重试落盘；失败时继续保持提示条 */
  const retryStorageSave = useCallback(() => {
    markStorageWritable()
    const ok = persist(data)
    notify(
      ok ? translate('shell.storage.retryDone') : translate('shell.storage.retryFailed'),
      ok ? 'success' : 'error',
    )
    return ok
  }, [data, markStorageWritable, notify, persist])

  /** 配额不足时的兜底出口：把完整标注导出为 JSON，用户可稍后导入恢复 */
  const exportLocalData = useCallback(() => {
    downloadJson(data, `namori-diary-${new Date().toISOString().slice(0, 10)}.json`)
    notify(translate('shell.storage.exportDone'), 'success')
  }, [data, notify])

  /** 导出解析失败时保留的原始缓存，便于排查或手工抢救 */
  const exportCorruptBackup = useCallback(() => {
    const raw = loadCorruptBackup()
    if (!raw) {
      notify(translate('shell.storage.corruptMissing'), 'error')
      return
    }
    const stamp = new Date().toISOString().slice(0, 10)
    downloadText(raw, `namori-userdata-corrupt-${stamp}.json`, 'application/json')
    notify(translate('shell.storage.corruptExported'), 'success')
  }, [notify])

  const value = useMemo<StoreValue>(
    () => ({
      index,
      landing,
      dailyPicks,
      workCount,
      hasGalleryText,
      galleryTextError,
      setGalleryTextNeeded,
      retryGalleryText,
      ensureTranslation,
      openRandom,
      items,
      allItems,
      excludedItems,
      deletedItems,
      lastDeletion,
      confirmedDiaryItems,
      pendingReviewItems,
      itemMap,
      loading,
      seedReady,
      error,
      data,
      annotations: data.items,
      tags: catalogue.tags,
      tagMap,
      tagUsage,
      dimensions: [...catalogue.dimensions].sort((a, b) => a.order - b.order),
      collections: data.collections,
      characters: catalogue.characters,
      characterCovers,
      storylines: catalogue.storylines,
      years,
      theme,
      toasts,
      storageIssue,
      notify,
      dismissToast,
      toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
      retryStorageSave,
      exportLocalData,
      exportCorruptBackup,
      getDate,
      getAnnotation,
      setItemTags,
      toggleTagOnItem,
      toggleFavorite,
      setFavorite,
      setExcluded,
      setReviewStatus,
      setNote,
      setItemLink,
      setStudy,
      setCrop,
      setDateOverride,
      confirmDate,
      setManualDate,
      addTag,
      addCharacterPresets,
      addCharacter,
      updateCharacter,
      setTranslation,
      deleteItems,
      restoreDeleted,
      clearDeletedRecords,
      undoDelete,
      importTranslations,
      addStoryline,
      updateStoryline,
      deleteStoryline,
      addToStoryline,
      removeStorylineBlock,
      reorderStorylineBlocks,
      addStorylineNote,
      updateTag,
      deleteTag,
      addTagToItems,
      removeTagFromItems,
      addDimension,
      renameDimension,
      deleteDimension,
      addCollection,
      updateCollection,
      deleteCollection,
      addToCollection,
      removeFromCollection,
      reorderCollection,
      importData,
      importReview,
      loadSeed,
      resetData,
    }),
    [
      index,
      landing,
      dailyPicks,
      workCount,
      hasGalleryText,
      galleryTextError,
      setGalleryTextNeeded,
      retryGalleryText,
      ensureTranslation,
      openRandom,
      items,
      allItems,
      excludedItems,
      deletedItems,
      lastDeletion,
      confirmedDiaryItems,
      pendingReviewItems,
      itemMap,
      characterCovers,
      loading,
      seedReady,
      error,
      data,
      catalogue,
      tagMap,
      tagUsage,
      years,
      theme,
      toasts,
      storageIssue,
      notify,
      dismissToast,
      retryStorageSave,
      exportLocalData,
      exportCorruptBackup,
      getDate,
      getAnnotation,
      setItemTags,
      toggleTagOnItem,
      toggleFavorite,
      setFavorite,
      setExcluded,
      setReviewStatus,
      setNote,
      setItemLink,
      setStudy,
      setCrop,
      setDateOverride,
      confirmDate,
      setManualDate,
      addTag,
      addCharacterPresets,
      addCharacter,
      updateCharacter,
      setTranslation,
      deleteItems,
      restoreDeleted,
      clearDeletedRecords,
      undoDelete,
      importTranslations,
      addStoryline,
      updateStoryline,
      deleteStoryline,
      addToStoryline,
      removeStorylineBlock,
      reorderStorylineBlocks,
      addStorylineNote,
      updateTag,
      deleteTag,
      addTagToItems,
      removeTagFromItems,
      addDimension,
      renameDimension,
      deleteDimension,
      addCollection,
      updateCollection,
      deleteCollection,
      addToCollection,
      removeFromCollection,
      reorderCollection,
      importData,
      importReview,
      loadSeed,
      resetData,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
