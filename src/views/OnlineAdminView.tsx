import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { useI18n } from '../i18n'
import { validateContentDocument } from '../lib/editable-content.mjs'
import { blankValue, collection, isMap, listRows, local, sections, updateRecord, validKey, type Json, type Row } from './online-admin/catalogue'
import { copy, type CopyKey } from './online-admin/copy'
import { Fields } from './online-admin/Fields'
import './online-admin/editor.css'

export interface OnlineRepository {
  read: (path: string) => Promise<{ value: unknown; sha: string }>
  write: (path: string, value: unknown, sha: string) => Promise<{ sha: string; url?: string }>
  prepareArtworkImage?: (file: File) => Promise<{ thumb: string; large: string; previewUrl?: string }>
  writeArtwork?: (document: unknown, sha: string, id: string, translations: unknown) => Promise<{ sha: string; url?: string }>
}
interface Props {
  account: string | null
  repository: OnlineRepository | null
  loginPanel: ReactNode
  onLogout: () => void
}
interface Draft {
  key: string
  id: string
  value: Json
  raw: string | null
  original: string
  sha: string
  isNew: boolean
  pendingImage?: boolean
  translations?: Json
}
interface SavedDraft { section: string; draft: Draft }
const batchSize = 40
const newTranslations = () => ({
  ja: { title: '', description: '', sourceLabel: '', badge: '' },
  en: { title: '', description: '', sourceLabel: '', badge: '' },
})
function needsTranslations(value: Json): value is Record<string, Json> {
  return isMap(value) && typeof value.category === 'string' && !value.category.endsWith('-manga')
}
function completeTranslations(copy: Json | undefined) {
  return isMap(copy) && ['ja', 'en'].every((lang) => {
    const row = copy[lang]
    return isMap(row) && ['title', 'description', 'badge', 'sourceLabel'].every((name) => typeof row[name] === 'string' && row[name].trim())
  })
}

function parseDraft(text: string | null): SavedDraft | null {
  if (!text) return null
  const value = JSON.parse(text) as SavedDraft
  const draft = value?.draft
  if (draft && sections.some((s) => s.id === value.section) && typeof draft.key === 'string' &&
    typeof draft.sha === 'string' && typeof draft.original === 'string' && typeof draft.id === 'string' &&
    'value' in draft && (draft.raw === null || typeof draft.raw === 'string')) return value
  return null
}

function fromRow(row: Row, sha: string): Draft {
  return { key: row.key, id: row.id, value: row.value, original: JSON.stringify(row.value), raw: null, sha, isNew: false }
}
function draftChanged(draft: Draft | null) {
  if (!draft) return false
  if (draft.isNew) return true
  if (draft.raw === null) return JSON.stringify(draft.value) !== draft.original
  try { return JSON.stringify(JSON.parse(draft.raw)) !== draft.original } catch { return true }
}
function errorText(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}
function downloadDraft(draft: Draft) {
  let content = draft.raw ?? JSON.stringify(draft.value, null, 2)
  if (draft.translations) {
    let artwork: unknown
    try { artwork = JSON.parse(content) } catch { artwork = content }
    content = JSON.stringify({ artwork, translations: draft.translations }, null, 2)
  }
  const href = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = href
  link.download = (draft.id.replace(/[^\p{L}\p{N}._-]/gu, '-') || 'draft') + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(href), 5000)
}

export function OnlineAdminView({ account, repository, loginPanel, onLogout }: Props) {
  if (!account || !repository) return <>{loginPanel}</>
  return <ArchiveEditor key={account} repository={repository} account={account} onLogout={onLogout} />
}

function ArchiveEditor({ repository, account, onLogout }: { repository: OnlineRepository; account: string; onLogout: () => void }) {
  const { locale } = useI18n()
  const tr = (key: CopyKey) => local(copy[key], locale)
  const storageKey = 'namori.editor.draft.' + account
  const [initial] = useState(() => {
    try { return parseDraft(sessionStorage.getItem(storageKey)) } catch { return null }
  })
  const restore = useRef(initial)
  const wantedId = useRef<string | null>(null)
  const editorPane = useRef<HTMLElement>(null)
  const [sectionId, setSectionId] = useState(initial?.section ?? sections[0].id)
  const section = sections.find((s) => s.id === sectionId) ?? sections[0]
  const [snapshot, setSnapshot] = useState<{ value: Json; sha: string } | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [revision, setRevision] = useState(0)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [notice, setNotice] = useState<'saved' | 'restored' | null>(null)
  const [commitUrl, setCommitUrl] = useState('')
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(batchSize)
  const [adding, setAdding] = useState(false)
  const [newId, setNewId] = useState('')
  const [idError, setIdError] = useState(false)
  const [preview, setPreview] = useState('')
  const [preparing, setPreparing] = useState(false)
  const busy = saving || preparing

  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    setSnapshot(null)
    setDraft(null)
    setAdding(false)
    setSaveError('')
    setPreview('')
    setConflict(false)
    setNotice(null)
    setSearch('')
    setLimit(batchSize)
    repository.read(section.file).then(({ value, sha }) => {
      if (!active) return
      const content = value as Json
      if (!collection(content, section) || typeof collection(content, section) !== 'object') throw new Error(section.file + ' / ' + section.path)
      setSnapshot({ value: content, sha })
      const stored = restore.current
      restore.current = null
      if (stored && stored.section === section.id) {
        setDraft(stored.draft)
        setNotice('restored')
        setConflict(stored.draft.sha !== sha)
      } else {
        const currentRows = listRows(content, section, 'zh')
        const target = wantedId.current
        wantedId.current = null
        const row = target ? currentRows.find((r) => r.id === target || r.key === target) : currentRows[0]
        if (row) setDraft(fromRow(row, sha))
        else if (target) { setAdding(true); setNewId(target); setIdError(false) }
      }
      setLoading(false)
    }).catch((error: unknown) => {
      if (active) { setLoadError(errorText(error)); setLoading(false) }
    })
    return () => { active = false }
  }, [section, repository, revision])

  const rows = useMemo(() => snapshot ? listRows(snapshot.value, section, locale) : [], [snapshot, section, locale])
  const matches = useMemo(() => {
    const term = search.trim().toLowerCase()
    return term ? rows.filter((row) => row.search.includes(term)) : rows
  }, [search, rows])
  const dirty = draftChanged(draft)

  useEffect(() => {
    // Keep one record in the signed-in maintainer's tab, including unfinished JSON.
    if (!snapshot || !draft) return
    try {
      if (dirty) sessionStorage.setItem(storageKey, JSON.stringify({ section: section.id, draft }))
      else sessionStorage.removeItem(storageKey)
    } catch { /* The beforeunload guard still applies if browser storage is full. */ }
  }, [snapshot, draft, dirty, storageKey, section.id])

  useEffect(() => {
    if (!dirty && !saving) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    const leave = (event: MouseEvent) => {
      if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return
      const target = new URL(anchor.href, location.href)
      if (target.origin === location.origin && target.pathname === location.pathname && !target.hash.startsWith('#/')) return
      if (saving || !window.confirm(local(copy.leave, locale))) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', leave, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('click', leave, true)
    }
  }, [dirty, saving, locale])

  const leaveRecord = () => {
    if (busy || (dirty && !window.confirm(tr('confirm')))) return false
    try { sessionStorage.removeItem(storageKey) } catch { /* Storage is optional. */ }
    return true
  }
  const clearFeedback = () => { setSaveError(''); setNotice(null); setCommitUrl(''); setConflict(false); setPreview('') }
  const changeSection = (id: string, target: string | null = null) => {
    if (!leaveRecord()) return
    wantedId.current = target
    setSectionId(id)
    if (sectionId === id) setRevision((n) => n + 1)
  }
  const select = (row: Row) => {
    if (!snapshot || (draft?.key === row.key && !draft.isNew) || !leaveRecord()) return
    clearFeedback()
    setAdding(false)
    setDraft(fromRow(row, snapshot.sha))
    if (window.matchMedia('(max-width: 780px)').matches) editorPane.current?.scrollIntoView({ block: 'start' })
  }
  const edit = (value: Json) => {
    setSaveError('')
    setNotice(null)
    setDraft((prev) => prev && { ...prev, value, raw: null })
  }
  const create = () => {
    if (!snapshot) return
    const key = newId.trim()
    const values = collection(snapshot.value, section)
    if (!validKey(key) || rows.some((r) => r.id === key) ||
      (isMap(values) && Object.prototype.hasOwnProperty.call(values, key))) { setIdError(true); return }
    if (!leaveRecord()) return
    let value = blankValue(rows[0]?.value ?? {})
    if (Array.isArray(values)) {
      if (isMap(value)) value = { ...value, id: key }
      else if (typeof value === 'string') value = key
    }
    if (section.id === 'art-copy') value = newTranslations()
    if (section.id === 'art') value = {
      id: key, title: '', description: '', category: 'collab-event', series: '摇曳百合', date: '', dateType: 'announcement',
      thumb: '', large: '', sourceLabel: '', sourceUrl: '', badge: '', copyright: '',
    }
    clearFeedback()
    setDraft({ key: Array.isArray(values) ? String(values.length) : key, id: key, value, raw: null, sha: snapshot.sha, original: '', isNew: true,
      translations: section.id === 'art' ? newTranslations() : undefined })
    setAdding(false)
  }
  const save = async () => {
    if (!draft || !snapshot || !dirty || busy || conflict || (draft.pendingImage && !preview)) return
    let value: Json
    try { value = draft.raw === null ? draft.value : JSON.parse(draft.raw) as Json }
    catch { setSaveError(tr('invalidJson')); return }
    setSaving(true)
    setSaveError('')
    setNotice(null)
    try {
      const document = updateRecord(snapshot.value, section, draft.key, value)
      validateContentDocument(section.file, document, snapshot.value)
      const combined = section.id === 'art' && draft.isNew && needsTranslations(value)
      if (combined && (!completeTranslations(draft.translations) || !repository.writeArtwork)) throw new Error(tr('translationsRequired'))
      const result = combined && repository.writeArtwork && isMap(value)
        ? await repository.writeArtwork(document, draft.sha, String(value.id), draft.translations)
        : await repository.write(section.file, document, draft.sha)
      setSnapshot({ value: document, sha: result.sha })
      const updated = listRows(document, section, locale).find((r) => r.key === draft.key)
      setDraft(updated ? fromRow(updated, result.sha) : null)
      setNotice('saved')
      setPreview('')
      setCommitUrl(result.url ?? '')
      try { sessionStorage.removeItem(storageKey) } catch { /* Storage is optional. */ }
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'status' in error && error.status === 409) setConflict(true)
      else setSaveError(errorText(error))
    } finally { setSaving(false) }
  }
  const toggleForm = () => {
    if (!draft || draft.raw === null) return
    try { edit(JSON.parse(draft.raw) as Json) } catch { setSaveError(tr('invalidJson')) }
  }
  const replaceImage = async (file: File) => {
    if (!draft || !isMap(draft.value) || !repository.prepareArtworkImage || busy) return
    setPreparing(true)
    setSaveError('')
    setNotice(null)
    try {
      const { thumb, large } = await repository.prepareArtworkImage(file)
      const next = { ...draft.value, thumb, large }
      delete (next as Record<string, Json>).localSource
      setDraft({ ...draft, value: next, raw: null, pendingImage: true })
      setPreview(URL.createObjectURL(file))
    } catch (error) { setSaveError(errorText(error)) }
    finally { setPreparing(false) }
  }
  const grouped = sections.filter((s, i) => i === 0 || sections[i - 1].group !== s.group)
  const selectedRow = draft && rows.find((r) => r.key === draft.key)
  const thumb = draft && isMap(draft.value) ? draft.value.thumb : null
  const relatedIds: Record<string, string> = {
    art: 'art-copy', 'art-copy': 'art', stories: 'story-copy', 'story-copy': 'stories',
    entries: 'translations', translations: 'entries', profiles: 'characters', characters: 'profiles',
  }
  const related = sections.find((s) => s.id === relatedIds[section.id])
  const changeSearch = useCallback((value: string) => { setSearch(value); setLimit(batchSize) }, [])

  return <div className="online-editor">
    <header className="oe-head">
      <h1>{tr('title')}</h1>
      <div className="oe-identity"><strong>@{account}</strong><button className="btn btn-sm" disabled={busy} onClick={() => { if (leaveRecord()) onLogout() }}>{tr('logout')}</button></div>
    </header>
    <div className="oe-workspace">
      <aside className="oe-index" aria-label={tr('records')}>
        <label className="oe-field"><span>{tr('section')}</span>
          <select className="input" value={sectionId} disabled={busy} onChange={(e) => changeSection(e.target.value)}>
            {grouped.map(({ group }) => <optgroup key={group[2]} label={local(group, locale)}>
              {sections.filter((s) => s.group === group).map((s) => <option key={s.id} value={s.id}>{local(s.label, locale)}</option>)}
            </optgroup>)}
          </select>
        </label>
        <div className="oe-search"><Icon name="search" size={16} /><input type="search" value={search} onChange={(e) => changeSearch(e.target.value)}
          aria-label={tr('search')} placeholder={tr('search')} /></div>
        <div className="oe-index-head"><h2>{tr(search.trim() ? 'match' : 'records')} <span>{matches.length}</span></h2>
          <button type="button" className="oe-add-link" disabled={!snapshot || busy} onClick={() => { setAdding(true); setNewId(''); setIdError(false) }}>
            <Icon name="plus" size={14} />{tr('add')}
          </button></div>
        {adding && <div className="oe-new"><label className="oe-field"><span>{tr('id')}</span><input className="input" value={newId} autoFocus
          onKeyDown={(e) => { if (e.key === 'Enter') create() }} onChange={(e) => { setNewId(e.target.value); setIdError(false) }} /></label>
          {idError && <p role="alert">{tr('invalidId')}</p>}
          <div className="oe-inline"><button type="button" className="btn btn-sm" onClick={create}>{tr('create')}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAdding(false)}>{tr('cancel')}</button></div></div>}
        <div className="oe-list" aria-busy={loading}>
          {matches.slice(0, limit).map((row) => <button type="button" key={row.key}
            aria-current={draft && !draft.isNew && draft.key === row.key ? 'true' : undefined} disabled={busy} onClick={() => select(row)}>
            <strong>{row.title}</strong>{row.title !== row.id && <small>{row.id}</small>}
          </button>)}
          {matches.length > limit && <button className="oe-more" onClick={() => setLimit((n) => n + batchSize)}>{tr('more')}</button>}
          {!matches.length && !loading && !loadError && <p>{tr(search ? 'none' : 'emptyFile')}</p>}
        </div>
      </aside>
      <section className="oe-document" ref={editorPane} aria-label={local(section.label, locale)}>
        {loading ? <p className="oe-empty" role="status">{tr('loading')}</p> : loadError ? <div className="oe-empty" role="alert">
          <strong>{tr('unavailable')}</strong><p>{loadError}</p><button className="btn" onClick={() => setRevision((n) => n + 1)}>{tr('retry')}</button></div>
        : !draft ? <p className="oe-empty">{tr('noSelection')}</p> : <>
          <header className="oe-document-head">
            {(preview || (!draft.pendingImage && typeof thumb === 'string' && /^extras\/[\w./-]+$/.test(thumb) && !thumb.includes('..'))) &&
              <img className="oe-thumb" alt="" src={preview || import.meta.env.BASE_URL + thumb} />}
            <div><p>{local(section.label, locale)}</p><h2>{draft.isNew ? tr('newRecord') : selectedRow?.title || draft.id}</h2>
              <small>{draft.id}</small></div>
          </header>
          <div className="oe-tools">
            <div className="segmented" aria-label={tr('form')}>
              <button type="button" disabled={busy} aria-pressed={draft.raw === null} className={draft.raw === null ? 'active' : ''} onClick={toggleForm}>{tr('form')}</button>
              <button type="button" disabled={busy} aria-pressed={draft.raw !== null} className={draft.raw !== null ? 'active' : ''} onClick={() => { if (draft.raw === null) setDraft({ ...draft, raw: JSON.stringify(draft.value, null, 2) }) }}>{tr('json')}</button>
            </div>
            {related && !draft.isNew && <button type="button" className="oe-related" disabled={busy} onClick={() => changeSection(related.id, draft.id)}>
              {local(related.label, locale)} <Icon name="right" size={13} /></button>}
          </div>
          <div className="oe-savebar">
            <button type="button" className="btn btn-primary" disabled={!dirty || busy || conflict || Boolean(draft.pendingImage && !preview)} onClick={() => void save()}>
              <Icon name="check" size={15} />{tr(saving ? 'saving' : 'save')}</button>
            {dirty && <><span className="oe-unsaved">{tr('unsaved')}</span><button type="button" className="btn btn-sm btn-ghost" disabled={busy}
              onClick={() => { if (!leaveRecord()) return; clearFeedback(); wantedId.current = draft.isNew ? null : draft.id; setRevision((n) => n + 1) }}>{tr('discard')}</button></>}
          </div>
          {notice && !conflict && <div className="oe-status" role="status">{tr(notice)} {notice === 'saved' && <div className="oe-inline">
            {commitUrl && <a href={commitUrl} target="_blank" rel="noopener noreferrer">{tr('commit')}</a>}
            <a href="https://github.com/xiex16070-jpg/namoridane/actions/workflows/deploy.yml" target="_blank" rel="noopener noreferrer">{tr('deployment')}</a>
          </div>}</div>}
          {saveError && <div className="oe-alert" role="alert">{saveError}</div>}
          {conflict && <div className="oe-alert" role="alert"><p>{tr('conflict')}</p><div className="oe-inline">
            <button className="btn btn-sm" onClick={() => downloadDraft(draft)}>{tr('download')}</button>
            <button className="btn btn-sm" onClick={() => { if (leaveRecord()) { wantedId.current = draft.id; setRevision((n) => n + 1) } }}>{tr('retry')}</button>
          </div></div>}
          <fieldset className="oe-inputs" disabled={busy} key={section.id + ':' + draft.key}>
            {section.id === 'art' && draft.raw === null && isMap(draft.value) && repository.prepareArtworkImage &&
              <div className="oe-image-input"><label className="oe-field">
                <span>{tr('image')}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) void replaceImage(file)
                }} />
                <small>{tr('imageHint')}</small></label>
                {Boolean(draft.value.localSource) && <small>{tr('localSourceHint')}</small>}
                {(preparing || draft.pendingImage) && <p role="status">{tr(preparing ? 'imageBusy' : preview ? 'imageReady' : 'imageAgain')}</p>}
              </div>}
            {draft.raw === null ? <Fields root name={draft.id} value={draft.value} onChange={edit} /> :
              <label className="oe-field"><span>{tr('rawLabel')}</span>
                <textarea className="input oe-json" spellCheck={false} value={draft.raw} onChange={(e) => {
                  setSaveError(''); setNotice(null); setDraft({ ...draft, raw: e.target.value })
                }} /></label>}
            {section.id === 'art' && draft.isNew && draft.translations && (draft.raw !== null || needsTranslations(draft.value)) &&
              <section className="oe-translations">
                <h3>{tr('newTranslations')}</h3>
                <Fields root name={tr('newTranslations')} value={draft.translations} onChange={(translations) => {
                  setSaveError(''); setDraft({ ...draft, translations })
                }} />
              </section>}
          </fieldset>
        </>}
      </section>
    </div>
  </div>
}
