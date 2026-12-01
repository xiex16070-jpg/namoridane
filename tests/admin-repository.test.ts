import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ADMIN_REPOSITORY, loginToRepository } from '../src/lib/admin-repository'
import { deleteRecord, sections } from '../src/views/online-admin/catalogue'

const base = `https://api.github.com/repos/${ADMIN_REPOSITORY}`
const path = 'data/tag-locales.json'
const document = JSON.parse(readFileSync(new URL('../data/tag-locales.json', import.meta.url), 'utf8'))
const originalSha = 'a'.repeat(40)
const newerSha = 'b'.repeat(40)
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status })
const blob = (value: unknown) => Buffer.from(JSON.stringify(value), 'utf8').toString('base64')

function mockGitHub(files: (url: string, init?: RequestInit) => Response, admin = true) {
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    expect(new URL(url).origin).toBe('https://api.github.com')
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer fixture')
    if (url.endsWith('/user')) return json({ login: 'maintainer' })
    if (url === base) return json({ full_name: ADMIN_REPOSITORY, permissions: { admin } })
    return files(url, init)
  })
  vi.stubGlobal('fetch', fetcher)
  return fetcher
}

afterEach(() => vi.unstubAllGlobals())

describe('online editor GitHub transport', () => {
  it('requires repository administrator permission and restricts writable paths', async () => {
    mockGitHub(() => json({}), false)
    await expect(loginToRepository('fixture', () => 'en')).rejects.toMatchObject({ status: 403 })
    const github = mockGitHub(() => json({}))
    const { repository } = await loginToRepository('fixture', () => 'en')
    await expect(repository.read('../.github/workflows/deploy.yml')).rejects.toMatchObject({ status: 403 })
    expect(github).toHaveBeenCalledTimes(2)
  })

  it('loads large UTF-8 JSON by blob SHA and saves to main with the original file version', async () => {
    const updated = { ...document, character: ['登場人物', 'Character tags'] }
    mockGitHub((url, init) => {
      if (url === `${base}/git/blobs/${originalSha}`) return json({ encoding: 'base64', content: blob(document) })
      if (init?.method === 'PUT') {
        const sent = JSON.parse(String(init.body))
        expect([sent.sha, sent.branch]).toEqual([originalSha, 'main'])
        expect(JSON.parse(Buffer.from(sent.content, 'base64').toString('utf8'))).toEqual(updated)
        return json({ content: { sha: newerSha }, commit: { html_url: 'https://github.com/example/commit' } })
      }
      expect(url).toBe(`${base}/contents/${path}?ref=main`)
      return json({ type: 'file', sha: originalSha, content: '', encoding: 'none' })
    })
    const { repository } = await loginToRepository('fixture', () => 'ja')
    const { value, sha } = await repository.read(path)
    expect(value).toEqual(document)
    expect(await repository.write(path, updated, sha)).toMatchObject({ sha: newerSha })
  })

  it('keeps concurrent edits and recognizes a successful write whose response was lost', async () => {
    const updated = { ...document, character: ['登場人物', 'Character tags'] }
    let saved: unknown = document
    let currentSha = originalSha
    let writes = 0
    mockGitHub((_url, init) => {
      if (init?.method === 'PUT') {
        writes++
        if (writes === 1) { currentSha = newerSha; return json({}, 409) }
        saved = updated
        throw new TypeError('connection closed')
      }
      return json({ type: 'file', sha: currentSha, content: blob(saved), encoding: 'base64' })
    })
    const { repository } = await loginToRepository('fixture', () => 'en')
    await repository.read(path)
    await expect(repository.write(path, updated, originalSha)).rejects.toMatchObject({ status: 409 })
    expect(await repository.write(path, updated, newerSha)).toMatchObject({ sha: newerSha })
    expect(writes).toBe(2)
  })

  it('publishes a new artwork and both translations with one fast-forward reference update', async () => {
    const painting = JSON.parse(readFileSync(new URL('../data/extras.json', import.meta.url), 'utf8')).items[0]
    const translations = JSON.parse(readFileSync(new URL('../data/extras-locales.json', import.meta.url), 'utf8'))[painting.id]
    const artPath = 'data/extras.json'
    const langPath = 'data/extras-locales.json'
    const previous = { items: [painting] }
    const doc = { items: [painting, { ...painting, id: 'extra_new_test' }] }
    const sentTrees: { path: string }[][] = []
    const refUpdates: unknown[] = []
    mockGitHub((url, init) => {
      if (url.includes('/contents/')) {
        const content = url.includes(artPath) ? previous : { [painting.id]: translations }
        return json({ type: 'file', sha: originalSha, encoding: 'base64', content: blob(content) })
      }
      if (url.endsWith('/git/ref/heads/main')) return json({ object: { sha: 'parent' } })
      if (url.endsWith('/git/commits/parent')) return json({ tree: { sha: 'original-tree' } })
      const body = JSON.parse(String(init?.body))
      if (url.endsWith('/git/blobs')) return json({ sha: newerSha })
      if (url.endsWith('/git/trees')) { sentTrees.push(body.tree); return json({ sha: 'new-tree' }) }
      if (url.endsWith('/git/commits')) {
        expect(body.parents).toEqual(['parent'])
        return json({ sha: 'commit', html_url: 'https://github.com/example/commit' })
      }
      expect(url).toBe(base + '/git/refs/heads/main')
      refUpdates.push(body)
      return json({})
    })
    const { repository } = await loginToRepository('fixture', () => 'zh')
    await repository.read(artPath)
    await expect(repository.writeArtwork(doc, originalSha, 'extra_new_test', {})).rejects.toThrow()
    expect(refUpdates).toEqual([])
    await repository.writeArtwork(doc, originalSha, 'extra_new_test', translations)
    expect(sentTrees[0].map((change) => change.path)).toEqual([artPath, langPath])
    expect(refUpdates).toEqual([{ sha: 'commit', force: false }])
  })

  it('returns administrator profile metadata, lists recent commits, and deletes records cleanly', async () => {
    mockGitHub((url) => {
      if (url.includes('/commits?')) {
        return json([
          {
            sha: '1234567890abcdef1234567890abcdef12345678',
            html_url: 'https://github.com/example/commit/1234567',
            commit: { message: 'Update overlay\n\ndetails', author: { name: 'Akari', date: '2026-12-01T12:00:00Z' } },
          },
        ])
      }
      return json({})
    })
    const session = await loginToRepository('fixture', () => 'zh')
    expect(session.profile.login).toBe('maintainer')
    expect(session.repoInfo.fullName).toBe(ADMIN_REPOSITORY)
    const commits = await session.repository.listCommits(5)
    expect(commits).toEqual([
      {
        sha: '1234567',
        message: 'Update overlay',
        date: '2026-12-01T12:00:00Z',
        author: 'Akari',
        url: 'https://github.com/example/commit/1234567',
      },
    ])

    const artSection = sections.find((s) => s.id === 'art')!
    const mapSection = sections.find((s) => s.id === 'translations')!
    expect(deleteRecord({ items: [{ id: 'a' }, { id: 'b' }] }, artSection, '0')).toEqual({ items: [{ id: 'b' }] })
    expect(deleteRecord({ translations: { a: { source: 'x' }, b: { source: 'y' } } }, mapSection, 'a')).toEqual({
      translations: { b: { source: 'y' } },
    })
  })
})
