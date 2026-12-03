import { EDITABLE_PATHS, validateArtworkTranslations, validateContentDocument } from './editable-content.mjs'
import type { Locale } from '../i18n/core'
import { prepareImage, type PendingArtworkImage } from './admin-artwork-image'

export const ADMIN_OWNER = 'xiex16070-jpg'
export const ADMIN_REPOSITORY = `${ADMIN_OWNER}/namoridane`
const branch = 'main'
const repo = `/repos/${ADMIN_REPOSITORY}`
export const tokenSetupUrl = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({
  name: 'Namori Diary editor', target_name: ADMIN_OWNER, contents: 'write',
}).toString()

const messages = {
  zh: {
    denied: '需要使用本站仓库管理员的 GitHub 账号。',
    expired: 'GitHub 无法验证此令牌。请检查令牌是否正确、过期或已撤销。',
    forbidden: 'GitHub 拒绝了请求。请检查令牌所选仓库、Contents 写入权限和仓库分支规则。',
    conflict: '该文件已有更新。请保留草稿，重新读取最新版本后再保存。',
    missing: 'GitHub 上找不到此文件或仓库。请核对路径和令牌所选仓库。',
    network: '无法连接 GitHub，请检查网络并重试。',
    path: '此路径不属于可编辑的内容文件。',
    invalid: 'GitHub 返回的文件或提交结果不完整，请重新读取。',
    changed: '请先读取此文档的最新版本。',
    media: '找不到这项画作引用的图片，未发布的图请重新选择',
    image: '请选择可解码的 JPEG、PNG 或 WebP 图片，最大 100 MiB。',
    translation: '请先在「画作译文」中按此 ID 保存完整的日文和英文标题、介绍、来源名称和徽标',
  },
  ja: {
    denied: 'このリポジトリの管理者アカウントでログインしてください。',
    expired: 'トークンを確認できません。入力内容、有効期限、失効状態を確認してください。',
    forbidden: 'GitHub が要求を拒否しました。対象リポジトリ、Contents の書き込み権限、ブランチのルールを確認してください。',
    conflict: 'このファイルは更新されています。下書きを保管し、最新版を読み込んでください。',
    missing: 'GitHub にファイルまたはリポジトリが見つかりません。パスとトークンの対象を確認してください。',
    network: 'GitHub に接続できません。ネットワークを確認して再試行してください。',
    path: 'このパスは編集対象に含まれていません。',
    invalid: 'GitHub の応答が不完全です。再読み込みしてください。',
    changed: '先に文書の最新版を読み込んでください。',
    media: '指定された画像がありません。未公開の画像はもう一度選んでください',
    image: '100 MiB 以下の JPEG・PNG・WebP 画像を選んでください。',
    translation: '先にこの ID の日本語・英語のタイトル、説明、出典名、バッジを作品の翻訳に保存してください',
  },
  en: {
    denied: 'Sign in with an administrator account for this repository.',
    expired: 'GitHub could not verify the token. Check its value, expiration and revocation status.',
    forbidden: 'GitHub denied the request. Check the selected repository, Contents write access and branch rules.',
    conflict: 'This file has changed. Keep your draft and reload the latest version before saving.',
    missing: 'GitHub could not find this file or repository. Check the path and the repository selected for the token.',
    network: 'Could not reach GitHub. Check your connection and try again.',
    path: 'This path is outside the editable content catalogue.',
    invalid: 'GitHub returned incomplete file or commit data. Reload and try again.',
    changed: 'Read the latest version of this document before saving.',
    media: 'Missing artwork image. Select any unpublished image again',
    image: 'Choose a readable JPEG, PNG or WebP image up to 100 MiB.',
    translation: 'First save a Japanese and English title, description, source label and badge for this ID in artwork translations',
  },
}

class RepositoryError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

function base64(bytes: Uint8Array) {
  const chunks: string[] = []
  for (let i = 0; i < bytes.length; i += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + 8192)))
  }
  return btoa(chunks.join(''))
}

interface GitFile {
  type: string
  sha: string
  encoding?: string
  content?: string
}

interface ArtworkFiles { id: string; thumb: string; large: string; localSource?: string; category: string; authorNote?: string }
interface DocumentChange { path: string; text: string; sha: string }
function imageFiles(row: ArtworkFiles) {
  return row.localSource ? [`images/original/${row.localSource}`] : [`public/${row.thumb}`, `public/${row.large}`]
}

export interface AdminAccountProfile {
  login: string
  name: string
  avatarUrl: string
  htmlUrl: string
}

export interface AdminRepoInfo {
  fullName: string
  defaultBranch: string
  pushedAt: string
  htmlUrl: string
}

export interface AdminCommitSummary {
  sha: string
  message: string
  date: string
  author: string
  url: string
}

export interface AdminDeployStatus {
  status: string
  conclusion: string | null
  updatedAt: string
  url: string
}

export async function loginToRepository(token: string, locale: () => Locale) {
  const copy = () => messages[locale()]
  const snapshots = new Map<string, { sha: string; text: string }>()
  const pending = new Map<string, PendingArtworkImage>()
  const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
    let res: Response
    try {
      res = await fetch(`https://api.github.com${path}`, {
        ...init, redirect: 'error', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: {
          Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28', ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        },
      })
    } catch {
      throw new RepositoryError(0, copy().network)
    }
    if (!res.ok) {
      const labels: Record<number, string> = {
        401: copy().expired, 403: copy().forbidden, 404: copy().missing, 409: copy().conflict,
      }
      throw new RepositoryError(res.status, labels[res.status] ?? `GitHub HTTP ${res.status}`)
    }
    return res.json() as Promise<T>
  }
  const [who, repository] = await Promise.all([
    request<{ login: string; name?: string | null; avatar_url?: string; html_url?: string }>('/user'),
    request<{ full_name: string; default_branch?: string; pushed_at?: string; html_url?: string; permissions?: { admin: boolean } }>(repo),
  ])
  if (!who.login || repository.full_name.toLowerCase() !== ADMIN_REPOSITORY.toLowerCase() || !repository.permissions?.admin) {
    throw new RepositoryError(403, copy().denied)
  }
  const profile: AdminAccountProfile = {
    login: who.login,
    name: who.name?.trim() || who.login,
    avatarUrl: who.avatar_url || '',
    htmlUrl: who.html_url || `https://github.com/${who.login}`,
  }
  const repoInfo: AdminRepoInfo = {
    fullName: repository.full_name,
    defaultBranch: repository.default_branch || branch,
    pushedAt: repository.pushed_at || '',
    htmlUrl: repository.html_url || `https://github.com/${ADMIN_REPOSITORY}`,
  }

  function endpoint(path: string) {
    if (!EDITABLE_PATHS.includes(path)) throw new RepositoryError(403, copy().path)
    return `${repo}/contents/${path}`
  }
  async function read(path: string) {
    const file = await request<GitFile>(`${endpoint(path)}?ref=${branch}`)
    if (file.type !== 'file' || !/^[a-f0-9]{40}$/.test(file.sha)) throw new RepositoryError(422, copy().invalid)
    // The Contents API omits inline data for files over 1 MiB.
    const blob = file.encoding === 'base64' && file.content ? file : await request<GitFile>(`${repo}/git/blobs/${file.sha}`)
    if (!blob.content || blob.encoding !== 'base64') throw new RepositoryError(422, copy().invalid)
    const text = new TextDecoder().decode(Uint8Array.from(atob(blob.content), (char) => char.charCodeAt(0)))
    const value: unknown = JSON.parse(text)
    snapshots.set(path, { sha: file.sha, text })
    return { value, sha: file.sha }
  }
  const post = <T>(path: string, payload: unknown) => request<T>(repo + path, { method: 'POST', body: JSON.stringify(payload) })
  // Commit the metadata and both image sizes together. A concurrent branch
  // update makes GitHub reject the non-fast-forward ref update.
  async function commitTogether(changes: DocumentChange[], images: PendingArtworkImage[]) {
    const ref = await request<{ object: { sha: string } }>(repo + '/git/ref/heads/' + branch)
    const parent = ref.object.sha
    const [current, files] = await Promise.all([
      request<{ tree: { sha: string } }>(repo + '/git/commits/' + parent),
      Promise.all(changes.map((change) => request<GitFile>(endpoint(change.path) + '?ref=' + parent))),
    ])
    if (files.some((file, i) => file.sha !== changes[i].sha)) throw new RepositoryError(409, copy().conflict)
    const entries: [string, Blob][] = changes.map((change) => [change.path, new Blob([change.text])])
    for (const image of images) entries.push(['public/' + image.large, image.original], ['public/' + image.thumb, image.thumbnail])
    const tree = await Promise.all(entries.map(async ([name, body]) => {
      const content = base64(new Uint8Array(await body.arrayBuffer()))
      const blob = await post<{ sha: string }>('/git/blobs', { content, encoding: 'base64' })
      return { path: name, mode: '100644', type: 'blob', sha: blob.sha }
    }))
    const next = await post<{ sha: string }>('/git/trees', { base_tree: current.tree.sha, tree })
    const commit = await post<{ sha: string; html_url: string }>('/git/commits', {
      message: 'Update artwork from Namori Diary', tree: next.sha, parents: [parent],
    })
    try {
      await request(repo + '/git/refs/heads/' + branch, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha, force: false }) })
    } catch (error) {
      if (error instanceof RepositoryError && error.status === 422) throw new RepositoryError(409, copy().conflict)
      throw error
    }
    changes.forEach((change, i) => snapshots.set(change.path, { sha: tree[i].sha, text: change.text }))
    return { sha: tree[0].sha, url: commit.html_url }
  }
  async function write(path: string, value: unknown, sha: string, companion?: DocumentChange) {
    const url = endpoint(path)
    const snapshot = snapshots.get(path)
    if (!snapshot || snapshot.sha !== sha) throw new RepositoryError(409, copy().changed)
    const previous = JSON.parse(snapshot.text)
    validateContentDocument(path, value, previous)
    if (path === 'data/extras-locales.json') {
      const { value: manifest } = await read('data/extras.json')
      validateArtworkTranslations(manifest as {items: ArtworkFiles[]}, value)
    }
    const images: PendingArtworkImage[] = []
    if (path === 'data/extras.json') {
      const records = (value as { items: ArtworkFiles[] }).items
      const prior = new Map((previous.items as ArtworkFiles[]).map((item) => [item.id, item]))
      const added = records.filter((item) => !item.category.endsWith('-manga') &&
        (!prior.has(item.id) || prior.get(item.id)?.category.endsWith('-manga') || Boolean(item.authorNote) !== Boolean(prior.get(item.id)?.authorNote)))
      if (added.length) {
        const translations = companion ? JSON.parse(companion.text) : (await read('data/extras-locales.json')).value
        try { validateArtworkTranslations({ items: added }, translations) }
        catch (error) { throw new RepositoryError(422, copy().translation + ' · ' + (error instanceof Error ? error.message : '')) }
      }
      const existing = new Set((previous.items as ArtworkFiles[]).flatMap(imageFiles))
      const required = new Set(records.flatMap(imageFiles))
      for (const image of pending.values()) {
        if (!required.has('public/' + image.large) && !required.has('public/' + image.thumb)) continue
        images.push(image)
        required.delete('public/' + image.large)
        required.delete('public/' + image.thumb)
      }
      for (const file of required) {
        if (existing.has(file)) continue
        try {
          const data = await request<GitFile>(`${repo}/contents/${file.split('/').map(encodeURIComponent).join('/')}?ref=${branch}`)
          if (data.type !== 'file') throw new RepositoryError(404, copy().missing)
        } catch (error) {
          if (error instanceof RepositoryError && error.status === 404) throw new RepositoryError(422, `${copy().media} · ${file}`)
          throw error
        }
      }
    }
    const text = JSON.stringify(value, null, 2) + '\n'
    try {
      if (images.length || companion) {
        const changes = [{ path, text, sha }, ...(companion ? [companion] : [])]
        const result = await commitTogether(changes, images)
        for (const image of images) pending.delete(image.large)
        return result
      }
      const result = await request<{ content: { sha: string }; commit: { html_url: string } }>(url, {
        method: 'PUT',
        body: JSON.stringify({ branch, sha, message: `Edit ${path} from Namori Diary`, content: base64(new TextEncoder().encode(text)) }),
      })
      snapshots.set(path, { sha: result.content.sha, text })
      return { sha: result.content.sha, url: result.commit.html_url }
    } catch (error) {
      // A lost response may follow a successful commit. Comparing the remote
      // content resolves that case without replaying the write.
      if (error instanceof RepositoryError && [0, 409, 422].includes(error.status)) {
        const current = await read(path).catch(() => null)
        if (current && JSON.stringify(current.value) === JSON.stringify(value)) return { sha: current.sha }
        if (current && current.sha !== sha) throw new RepositoryError(409, copy().conflict)
      }
      throw error
    }
  }
  async function prepareArtworkImage(file: File) {
    const image = await prepareImage(file, copy().image)
    pending.set(image.large, image)
    return { large: image.large, thumb: image.thumb }
  }
  async function writeArtwork(value: unknown, sha: string, id: string, translations: unknown) {
    const path = 'data/extras.json'
    const previous = snapshots.get(path)
    if (!previous || previous.sha !== sha) throw new RepositoryError(409, copy().changed)
    validateContentDocument(path, value, JSON.parse(previous.text))
    if (!(value as {items: ArtworkFiles[]}).items.some((item) => item.id === id) ||
        (JSON.parse(previous.text).items as ArtworkFiles[]).some((item) => item.id === id)) {
      throw new RepositoryError(409, copy().conflict)
    }
    const langPath = 'data/extras-locales.json'
    const original = await read(langPath)
    const all = original.value as Record<string, unknown>
    if (Object.prototype.hasOwnProperty.call(all, id)) {
      if (JSON.stringify(all[id]) !== JSON.stringify(translations)) throw new RepositoryError(409, copy().conflict)
      return write(path, value, sha)
    }
    const updated = { ...all, [id]: translations }
    validateContentDocument(langPath, updated, all)
    return write(path, value, sha, { path: langPath, text: JSON.stringify(updated, null, 2) + '\n', sha: original.sha })
  }
  async function listCommits(limit = 6): Promise<AdminCommitSummary[]> {
    const rows = await request<
      {
        sha: string
        html_url: string
        commit: { message: string; author?: { name?: string; date?: string } }
      }[]
    >(`${repo}/commits?sha=${branch}&per_page=${Math.min(20, Math.max(1, limit))}`)
    return rows.map((row) => ({
      sha: row.sha.slice(0, 7),
      message: (row.commit.message || '').split('\n')[0],
      date: row.commit.author?.date || '',
      author: row.commit.author?.name || profile.login,
      url: row.html_url,
    }))
  }
  async function latestDeploy(): Promise<AdminDeployStatus | null> {
    if (import.meta.env.VITE_DEPLOY_TARGET === 'cloudflare') return null
    try {
      const data = await request<{
        workflow_runs?: { status: string; conclusion: string | null; updated_at: string; html_url: string }[]
      }>(`${repo}/actions/workflows/deploy.yml/runs?per_page=1`)
      const run = data.workflow_runs?.[0]
      if (!run) return null
      return {
        status: run.status,
        conclusion: run.conclusion,
        updatedAt: run.updated_at,
        url: run.html_url,
      }
    } catch {
      return null
    }
  }
  return {
    account: who.login,
    profile,
    repoInfo,
    repository: {
      read,
      write: (path: string, value: unknown, sha: string) => write(path, value, sha),
      writeArtwork,
      prepareArtworkImage,
      listCommits,
      latestDeploy,
    },
  }
}
