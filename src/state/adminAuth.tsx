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
import { getLocale } from '../i18n/core'
import type {
  AdminAccountProfile,
  AdminCommitSummary,
  AdminDeployStatus,
  AdminRepoInfo,
  loginToRepository as LoginToRepositoryFn,
} from '../lib/admin-repository'

const loadAdminRepo = () => import('../lib/admin-repository')
import type { ExtraArtwork } from '../views/ExtrasView'
import type { DateOverride, Storyline, Translation } from '../types'

const LOCAL_TOKEN_KEY = 'namori.github.admin.token.v1'
const SESSION_TOKEN_KEY = 'namori.github.admin.session.v1'
const PROFILE_CACHE_KEY = 'namori.github.admin.profile.v1'

export interface LiveOverlayPatch {
  updatedAt?: string
  translations?: Record<string, Translation>
  storylines?: Storyline[]
  characters?: Record<string, { cv?: string; role?: string; traits?: string }>
  dateFixes?: Record<string, DateOverride>
  itemTags?: Record<string, string[]>
}

export interface LiveExtrasPatch {
  updatedAt: string
  items: ExtraArtwork[]
}

export type AdminSession = Awaited<ReturnType<typeof LoginToRepositoryFn>>
export type TokenPersistence = 'local' | 'session'

export interface AdminAuthState {
  status: 'anonymous' | 'restoring' | 'authenticated'
  isAuthenticated: boolean
  account: string | null
  profile: AdminAccountProfile | null
  repoInfo: AdminRepoInfo | null
  repository: AdminSession['repository'] | null
  persistence: TokenPersistence
  restoreError: string
  commits: AdminCommitSummary[]
  deployStatus: AdminDeployStatus | null
  syncing: boolean
  lastSyncedAt: string | null
  liveOverlay: LiveOverlayPatch | null
  liveExtras: LiveExtrasPatch | null
  signIn: (token: string, remember?: boolean) => Promise<AdminSession>
  logout: () => void
  refreshFromGit: (options?: { includeData?: boolean }) => Promise<boolean>
  saveInlineTranslation: (itemId: string, source: string, zhText: string) => Promise<{ url?: string }>
}

const AdminAuthContext = createContext<AdminAuthState | null>(null)

export function readStoredAdminToken(): { token: string; persistence: TokenPersistence } | null {
  try {
    const localToken = localStorage.getItem(LOCAL_TOKEN_KEY)?.trim()
    if (localToken) return { token: localToken, persistence: 'local' }
  } catch {
    // 忽略受限环境
  }
  try {
    const sessionToken = sessionStorage.getItem(SESSION_TOKEN_KEY)?.trim()
    if (sessionToken) return { token: sessionToken, persistence: 'session' }
  } catch {
    // 忽略受限环境
  }
  return null
}

export function writeStoredAdminToken(token: string, persistence: TokenPersistence): void {
  clearStoredAdminToken()
  try {
    if (persistence === 'local') localStorage.setItem(LOCAL_TOKEN_KEY, token)
    else sessionStorage.setItem(SESSION_TOKEN_KEY, token)
  } catch {
    // 隐私模式无法写入时仍允许本次内存会话
  }
}

export function clearStoredAdminToken(): void {
  try {
    localStorage.removeItem(LOCAL_TOKEN_KEY)
    localStorage.removeItem(PROFILE_CACHE_KEY)
  } catch {
    // ignore
  }
  try {
    sessionStorage.removeItem(SESSION_TOKEN_KEY)
  } catch {
    // ignore
  }
}

function readCachedProfile(): AdminAccountProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AdminAccountProfile>
    if (typeof parsed.login === 'string' && parsed.login) {
      return {
        login: parsed.login,
        name: parsed.name || parsed.login,
        avatarUrl: parsed.avatarUrl || '',
        htmlUrl: parsed.htmlUrl || `https://github.com/${parsed.login}`,
      }
    }
  } catch {
    // ignore
  }
  return null
}

function saveCachedProfile(profile: AdminAccountProfile, persistence: TokenPersistence) {
  if (persistence !== 'local') return
  try {
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile))
  } catch {
    // ignore
  }
}

function mergeExtrasWithLocales(
  manifest: { updatedAt?: string; items?: ExtraArtwork[] },
  locales: Record<string, ExtraArtwork['locales']>,
): LiveExtrasPatch | null {
  if (!Array.isArray(manifest?.items)) return null
  const items = manifest.items.map((raw) => {
    const item = { ...raw }
    delete (item as Record<string, unknown>).localSource
    const loc = locales?.[item.id]
    return loc ? { ...item, locales: loc } : item
  })
  return {
    updatedAt: manifest.updatedAt || new Date().toISOString(),
    items,
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const initialStored = useRef(readStoredAdminToken())
  const [status, setStatus] = useState<'anonymous' | 'restoring' | 'authenticated'>(() =>
    initialStored.current ? 'restoring' : 'anonymous',
  )
  const [session, setSession] = useState<AdminSession | null>(null)
  const [cachedProfile, setCachedProfile] = useState<AdminAccountProfile | null>(() =>
    initialStored.current ? readCachedProfile() : null,
  )
  const [persistence, setPersistence] = useState<TokenPersistence>(
    () => initialStored.current?.persistence ?? 'local',
  )
  const [restoreError, setRestoreError] = useState('')
  const [commits, setCommits] = useState<AdminCommitSummary[]>([])
  const [deployStatus, setDeployStatus] = useState<AdminDeployStatus | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const [liveOverlay, setLiveOverlay] = useState<LiveOverlayPatch | null>(null)
  const [liveExtras, setLiveExtras] = useState<LiveExtrasPatch | null>(null)

  const pullGitState = useCallback(
    async (repo: AdminSession['repository'], includeData = true): Promise<boolean> => {
      setSyncing(true)
      try {
        const [commitRows, deploy] = await Promise.all([
          repo.listCommits(6).catch(() => null),
          repo.latestDeploy().catch(() => null),
        ])
        if (commitRows) setCommits(commitRows)
        if (deploy !== undefined) setDeployStatus(deploy)

        if (includeData) {
          const [overlayRes, extrasRes, extrasLocRes] = await Promise.all([
            repo.read('data/overlay.json').catch(() => null),
            repo.read('data/extras.json').catch(() => null),
            repo.read('data/extras-locales.json').catch(() => null),
          ])
          if (overlayRes?.value && typeof overlayRes.value === 'object') {
            setLiveOverlay(overlayRes.value as LiveOverlayPatch)
          }
          if (extrasRes?.value && typeof extrasRes.value === 'object') {
            const merged = mergeExtrasWithLocales(
              extrasRes.value as { updatedAt?: string; items?: ExtraArtwork[] },
              (extrasLocRes?.value ?? {}) as Record<string, ExtraArtwork['locales']>,
            )
            if (merged) setLiveExtras(merged)
          }
        }
        setLastSyncedAt(new Date().toISOString())
        return true
      } catch {
        return false
      } finally {
        setSyncing(false)
      }
    },
    [],
  )

  // 页面启动时自动静默恢复持久化 GitHub 会话，免去每次重新登录
  useEffect(() => {
    const stored = initialStored.current
    if (!stored) return
    let active = true
    loadAdminRepo()
      .then(({ loginToRepository }) => loginToRepository(stored.token, getLocale))
      .then((nextSession) => {
        if (!active) return
        setSession(nextSession)
        setCachedProfile(nextSession.profile)
        saveCachedProfile(nextSession.profile, stored.persistence)
        setPersistence(stored.persistence)
        setStatus('authenticated')
        setRestoreError('')
        void pullGitState(nextSession.repository, true)
      })
      .catch((err: unknown) => {
        if (!active) return
        const code = typeof err === 'object' && err !== null && 'status' in err ? Number(err.status) : -1
        // 令牌失效/被撤销/无权限时清理失效凭据；临时断网(0)则保留本地令牌等待下次恢复
        if (code === 401 || code === 403 || code === 404) {
          clearStoredAdminToken()
          setCachedProfile(null)
        }
        setRestoreError(err instanceof Error ? err.message : String(err))
        setStatus('anonymous')
      })
    return () => {
      active = false
    }
  }, [pullGitState])

  const signIn = useCallback(
    async (rawToken: string, remember = true) => {
      const token = rawToken.trim()
      const { loginToRepository } = await loadAdminRepo()
      const nextSession = await loginToRepository(token, getLocale)
      const mode: TokenPersistence = remember ? 'local' : 'session'
      writeStoredAdminToken(token, mode)
      saveCachedProfile(nextSession.profile, mode)
      setPersistence(mode)
      setSession(nextSession)
      setCachedProfile(nextSession.profile)
      setStatus('authenticated')
      setRestoreError('')
      void pullGitState(nextSession.repository, true)
      return nextSession
    },
    [pullGitState],
  )

  const logout = useCallback(() => {
    clearStoredAdminToken()
    setSession(null)
    setCachedProfile(null)
    setCommits([])
    setDeployStatus(null)
    setLastSyncedAt(null)
    setLiveOverlay(null)
    setLiveExtras(null)
    setRestoreError('')
    setStatus('anonymous')
  }, [])

  const refreshFromGit = useCallback(
    async (options?: { includeData?: boolean }) => {
      if (!session?.repository) return false
      return pullGitState(session.repository, options?.includeData ?? true)
    },
    [session, pullGitState],
  )

  const saveInlineTranslation = useCallback(
    async (itemId: string, source: string, zhText: string) => {
      if (!session?.repository) throw new Error('Not signed in')
      const { value, sha } = await session.repository.read('data/overlay.json')
      const doc = value as Record<string, unknown>
      const prevTranslations =
        doc.translations && typeof doc.translations === 'object'
          ? (doc.translations as Record<string, unknown>)
          : {}
      const now = new Date().toISOString()
      const nextEntry: Translation = {
        source: source.trim() || '（纯画面插画，无文字）',
        slots: [{ lang: 'zh', label: '中文', text: zhText.trim() }],
        updatedAt: now,
      }
      const nextDoc = {
        ...doc,
        updatedAt: now,
        translations: {
          ...prevTranslations,
          [itemId]: nextEntry,
        },
      }
      const result = await session.repository.write('data/overlay.json', nextDoc, sha)
      setLiveOverlay(nextDoc as LiveOverlayPatch)
      void pullGitState(session.repository, false)
      return { url: 'url' in result ? result.url : undefined }
    },
    [session, pullGitState],
  )

  const value = useMemo<AdminAuthState>(
    () => ({
      status,
      isAuthenticated: status === 'authenticated' && Boolean(session),
      account: session?.account ?? cachedProfile?.login ?? null,
      profile: session?.profile ?? cachedProfile,
      repoInfo: session?.repoInfo ?? null,
      repository: session?.repository ?? null,
      persistence,
      restoreError,
      commits,
      deployStatus,
      syncing,
      lastSyncedAt,
      liveOverlay,
      liveExtras,
      signIn,
      logout,
      refreshFromGit,
      saveInlineTranslation,
    }),
    [
      status,
      session,
      cachedProfile,
      persistence,
      restoreError,
      commits,
      deployStatus,
      syncing,
      lastSyncedAt,
      liveOverlay,
      liveExtras,
      signIn,
      logout,
      refreshFromGit,
      saveInlineTranslation,
    ],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth(): AdminAuthState {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth 必须在 AdminAuthProvider 内使用')
  return ctx
}
