import { useId, useState } from 'react'
import { useI18n } from '../../i18n'
import { Icon } from '../../components/Icon'
import { Select } from '../../components/Select'
import { blankValue, isMap, local, validKey, type Json, type Words } from './catalogue'
import { copy, names, type CopyKey } from './copy'

const emptyValues: Record<string, Json> = { string: '', number: 0, boolean: false, object: {}, array: [], null: null }
const types = Object.keys(emptyValues) as (keyof typeof emptyValues & CopyKey)[]
const longFields = new Set(['description', 'caption', 'text', 'note', 'source', 'detail', 'authorNote', 'authorNoteZh', 'body', 'lead'])
const choiceFields: Record<string, Record<string, Words>> = {
  category: {
    'yuruyuri-manga': ['摇曳百合单行本封面','ゆるゆり単行本表紙','YuruYuri manga cover'],
    'oomuroke-manga': ['大室家单行本封面','大室家単行本表紙','Oomuro-ke manga cover'],
    'art-book': ['画集与相关出版物','画集・関連刊行物','Art books & related publications'],
    'anime-visual': ['动画与电影','アニメ・映画','Anime and film'],
    'celebration': ['节日与贺图','記念・お祝い','Celebrations and greetings'],
    'collab-event': ['联动与展览','コラボ・展覧会','Collaborations and exhibitions'],
    'sketch-making': ['草稿与制作','ラフ・制作','Sketches and making-of'],
  },
  artCredit: { namori: ['なもり绘制','なもりによるイラスト','Illustrated by Namori'], 'anime-promotion': ['动画宣传美术','アニメ宣伝ビジュアル','Anime promotional artwork'] },
  dateType: {
    publication: ['出版','出版','Publication'], post: ['发帖','投稿','Post'], announcement: ['公告','告知','Announcement'],
    exhibition: ['展出','展示','Exhibition'], release: ['发行','発売','Release'],
  },
}
const firstFields = ['title', 'name', 'subtitle', 'description', 'caption', 'source', 'slots', 'date', 'dateEnd', 'series', 'category']
const priority = (name: string) => firstFields.includes(name) ? firstFields.indexOf(name) : firstFields.length
type Props = { name: string; value: Json; onChange: (value: Json) => void; root?: boolean }

export function Fields({ name, value, onChange, root = false }: Props) {
  const { locale } = useI18n()
  const tr = (key: CopyKey) => local(copy[key], locale)
  const title = names[name] ? local(names[name], locale) : name
  const inputId = useId()
  const [expanded, setExpanded] = useState(root || ['ja', 'en', 'zh', 'slots'].includes(name))
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState('string')
  const [error, setError] = useState(false)

  if (value === null) {
    return (
      <div className="oe-field">
        <span>{title}</span>
        <Select
          ariaLabel={title}
          value="null"
          onChange={(nextType) => onChange(emptyValues[nextType])}
          options={types.map((type) => ({ value: type, label: tr(type) }))}
        />
      </div>
    )
  }
  if (typeof value === 'boolean') {
    return <label className="oe-check"><input type="checkbox" checked={value} onChange={(e) => onChange(e.currentTarget.checked)} />{title}</label>
  }
  if (typeof value === 'number') {
    return <label className="oe-field"><span>{title}</span><input className="input" type="number" step="any" value={value}
      onChange={(e) => { if (Number.isFinite(e.currentTarget.valueAsNumber)) onChange(e.currentTarget.valueAsNumber) }} /></label>
  }
  if (typeof value === 'string') {
    const choices = choiceFields[name]
    if (choices && (value === '' || Object.prototype.hasOwnProperty.call(choices, value))) {
      return (
        <div className="oe-field">
          <span>{title}</span>
          <Select
            ariaLabel={title}
            value={value}
            onChange={(next) => onChange(next)}
            options={[
              ...(!value ? [{ value: '', label: '—' }] : []),
              ...Object.entries(choices).map(([id, label]) => ({ value: id, label: local(label, locale) })),
            ]}
          />
        </div>
      )
    }
    const long = longFields.has(name) || value.length > 90 || value.includes('\n')
    return <div className="oe-field">
      <label htmlFor={inputId}>{title}</label>
      {long ? <textarea id={inputId} className="input" rows={Math.min(10, Math.max(3, value.split('\n').length + 1))}
        value={value} onChange={(e) => onChange(e.currentTarget.value)} /> :
        <input id={inputId} className="input" type={['date', 'dateEnd'].includes(name) && (!value || /^\d{4}-\d{2}-\d{2}$/.test(value)) ? 'date' : 'text'}
          value={value} onChange={(e) => onChange(e.currentTarget.value)} />}
    </div>
  }

  const sequence = Array.isArray(value)
  const entries = Object.entries(value)
  if (root && !sequence) entries.sort(([a], [b]) => priority(a) - priority(b))
  const changeChild = (key: string, next: Json) => {
    if (sequence) onChange(value.map((item, i) => i === Number(key) ? next : item))
    else onChange({ ...value, [key]: next })
  }
  const removeChild = (key: string) => {
    if (!window.confirm(tr('confirmRemove'))) return
    if (sequence) onChange(value.filter((_, i) => i !== Number(key)))
    else onChange(Object.fromEntries(entries.filter(([id]) => id !== key)))
  }
  const addChild = () => {
    const key = newName.trim()
    if (!sequence && (!validKey(key) || Object.prototype.hasOwnProperty.call(value, key))) {
      setError(true)
      return
    }
    const initial = emptyValues[newType]
    if (sequence) onChange([...value, value.length && newType === 'object' && isMap(value[0]) ? blankValue(value[0]) : initial])
    else onChange({ ...value, [key]: initial })
    setAdding(false)
    setError(false)
    setNewName('')
  }
  const startAdd = () => {
    const first = sequence ? value[0] : ''
    const type = first === null ? 'null' : Array.isArray(first) ? 'array' : typeof first
    setNewType(Object.prototype.hasOwnProperty.call(emptyValues, type) ? type : 'string')
    setAdding(true)
  }

  return <div className={root ? 'oe-fields' : 'oe-branch'}>
    {!root && <button type="button" className="oe-branch-toggle" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      <Icon name={expanded ? 'down' : 'right'} size={14} /><strong>{title}</strong><span className="oe-count">{entries.length}</span>
    </button>}
    {expanded && <div className={root ? '' : 'oe-branch-content'}>
      {entries.map(([key, child]) => {
        const label = sequence ? (isMap(child) && typeof child.lang === 'string' ? child.lang : String(Number(key) + 1)) : key
        return <div className="oe-field-row" key={key}>
          <Fields name={label} value={child} onChange={(next) => changeChild(key, next)} />
          <button type="button" className="oe-remove" title={tr('remove')} aria-label={tr('remove') + ' ' + (names[label] ? local(names[label], locale) : label)}
            onClick={() => removeChild(key)}><Icon name="close" size={14} /></button>
        </div>
      })}
      {adding ? <div className="oe-add-field">
        {!sequence && <label className="oe-field"><span>{tr('fieldName')}</span><input className="input" autoFocus
          value={newName} onChange={(e) => { setNewName(e.currentTarget.value); setError(false) }} /></label>}
        <div className="oe-field">
          <span>{tr('type')}</span>
          <Select
            ariaLabel={tr('type')}
            value={newType}
            onChange={(next) => setNewType(next)}
            options={types.map((type) => ({ value: type, label: tr(type) }))}
          />
        </div>
        <button type="button" className="btn btn-sm" onClick={addChild}>{tr(sequence ? 'addValue' : 'addField')}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setAdding(false); setError(false) }}>{tr('cancel')}</button>
        {error && <span role="alert">{tr('invalidId')}</span>}
      </div> : <button type="button" className="oe-add-link" onClick={startAdd}><Icon name="plus" size={14} />{tr(sequence ? 'addValue' : 'addField')}</button>}
    </div>}
  </div>
}
