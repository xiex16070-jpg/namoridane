import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../state/store'
import { useI18n } from '../i18n'
import { Icon } from '../components/Icon'
import { SmartImage } from '../components/SmartImage'
import { navigate } from '../lib/router'
import { presetAvatarPath, presetCharacterProfile } from '../lib/constants'
import {
  CHARACTER_RELATIONS,
  FACTIONS,
  RELATION_KIND_META,
  RELATION_NODES,
  type FactionId,
  type RelationKind,
} from '../data/relations'

const BASE = import.meta.env.BASE_URL
const VIEW_W = 1060
const VIEW_H = 680

function edgePath(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  curve = 0,
): { d: string; mx: number; my: number } {
  const dx = bx - ax
  const dy = by - ay
  const dist = Math.hypot(dx, dy) || 1
  const nx = -dy / dist
  const ny = dx / dist
  const cx = (ax + bx) / 2 + nx * curve
  const cy = (ay + by) / 2 + ny * curve
  // Quadratic midpoint at t=0.5
  const mx = 0.25 * ax + 0.5 * cx + 0.25 * bx
  const my = 0.25 * ay + 0.5 * cy + 0.25 * by
  return {
    d: `M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`,
    mx,
    my,
  }
}

export function RelationsView() {
  const { tags, characters, characterCovers, confirmedDiaryItems, annotations } = useStore()
  const { locale } = useI18n()
  const [activeKinds, setActiveKinds] = useState<Set<RelationKind>>(
    () => new Set<RelationKind>(['bond', 'family', 'club', 'school']),
  )
  const [factionFilter, setFactionFilter] = useState<FactionId | 'all'>('all')
  const [selectedNodeId, setSelectedNodeId] = useState<string>('char_toshinou_kyouko')
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph')
  const [zoom, setZoom] = useState(1)
  const canvasRef = useRef<HTMLDivElement>(null)

  const tagMap = useMemo(() => new Map(tags.map((tag) => [tag.id, tag])), [tags])
  const charMap = useMemo(() => new Map(characters.map((c) => [c.id, c])), [characters])
  const nodeMap = useMemo(() => new Map(RELATION_NODES.map((n) => [n.id, n])), [])
  const factionMap = useMemo(() => new Map(FACTIONS.map((f) => [f.id, f])), [])

  // 从 1,037 篇绘日记实时计算角色出场数与两两共同出场次数
  const { soloCount, pairCount } = useMemo(() => {
    const solo = new Map<string, number>()
    const pairs = new Map<string, number>()
    for (const { id } of confirmedDiaryItems) {
      const ann = annotations[id]
      const chars = ann.tags.filter((id) => id.startsWith('char_'))
      for (const c of chars) solo.set(c, (solo.get(c) ?? 0) + 1)
      for (let i = 0; i < chars.length; i++) {
        for (let j = i + 1; j < chars.length; j++) {
          const key = chars[i] < chars[j] ? `${chars[i]}|${chars[j]}` : `${chars[j]}|${chars[i]}`
          pairs.set(key, (pairs.get(key) ?? 0) + 1)
        }
      }
    }
    return { soloCount: solo, pairCount: pairs }
  }, [confirmedDiaryItems, annotations])

  const getPairCount = (a: string, b: string) => {
    const key = a < b ? `${a}|${b}` : `${b}|${a}`
    return pairCount.get(key) ?? 0
  }

  const visibleEdges = useMemo(() => {
    return CHARACTER_RELATIONS.filter((rel) => {
      if (!activeKinds.has(rel.kind)) return false
      if (factionFilter === 'all') return true
      const fromNode = nodeMap.get(rel.from)
      const toNode = nodeMap.get(rel.to)
      return fromNode?.faction === factionFilter || toNode?.faction === factionFilter
    })
  }, [activeKinds, factionFilter, nodeMap])

  const selectedEdge = visibleEdges.find((edge) => edge.id === selectedEdgeId)

  const highlightedNodes = useMemo(() => {
    const set = new Set<string>()
    if (selectedEdge) {
      set.add(selectedEdge.from)
      set.add(selectedEdge.to)
      return set
    }
    if (selectedNodeId) {
      set.add(selectedNodeId)
      for (const rel of visibleEdges) {
        if (rel.from === selectedNodeId) set.add(rel.to)
        if (rel.to === selectedNodeId) set.add(rel.from)
      }
    }
    return set
  }, [selectedEdge, selectedNodeId, visibleEdges])

  const selectedNodeRelations = useMemo(() => {
    if (!selectedNodeId) return []
    return visibleEdges.filter((r) => r.from === selectedNodeId || r.to === selectedNodeId)
  }, [selectedNodeId, visibleEdges])

  const toggleKind = (kind: RelationKind) => {
    setActiveKinds((prev) => {
      const next = new Set(prev)
      if (next.has(kind)) {
        if (next.size > 1) next.delete(kind)
      } else {
        next.add(kind)
      }
      return next
    })
  }

  const avatarOf = (id: string): string => {
    const preset = presetAvatarPath(id)
    return preset ? `${BASE}${preset}` : characterCovers.get(id)?.src ?? ''
  }

  const nameOf = (id: string) => tagMap.get(id)?.name ?? id

  const ui =
    locale === 'en'
      ? {
          eyebrow: 'Relationship Map',
          title: 'Character Relationships',
          sub: 'Interactive web of YuruYuri & Oomuro-ke bonds, families, clubs, and live diary co-appearances.',
          allFactions: 'All groups',
          graphView: 'Graph',
          listView: 'Directory',
          appearances: 'appearances',
          coAppearances: 'shared diaries',
          viewGallery: 'View solo gallery',
          viewPairDiary: 'Search shared diaries',
          relationsTitle: 'Connections',
          clickHint: 'Click any character or relation line to inspect details',
        }
      : locale === 'ja'
        ? {
            eyebrow: 'Relationship Map',
            title: 'キャラクター相関図',
            sub: '『ゆるゆり』『大室家』20名の絆・姉妹・部活関係と絵日記での共演回数を一覧できます。',
            allFactions: 'すべてのグループ',
            graphView: '相関図',
            listView: '関係リスト',
            appearances: '回登場',
            coAppearances: '回共演',
            viewGallery: 'このキャラの絵日記',
            viewPairDiary: '2人の共演絵日記を見る',
            relationsTitle: '関連する人物',
            clickHint: '人物または関係線をクリックすると詳細が表示されます',
          }
        : {
            eyebrow: 'Relationship Map',
            title: '人物关系网',
            sub: '直观呈现《摇曳百合》与《大室家》全 20 位角色的羁绊、亲属、社团与教师关系，并实时联动绘日记共同出场次数。',
            allFactions: '全部阵营',
            graphView: '可视化图谱',
            listView: '关系清单',
            appearances: '篇出场',
            coAppearances: '篇共同出场',
            viewGallery: '查看该角色全部绘日记',
            viewPairDiary: '查看共同出场的绘日记',
            relationsTitle: '人物关联',
            clickHint: '点击任意角色头像或连线查看详细关系与绘日记共演记录',
          }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    function zoomOnWheel(event: WheelEvent) {
      if (!event.ctrlKey) return
      event.preventDefault()
      setZoom((z) => Math.min(1.5, Math.max(0.75, Number((z - event.deltaY * 0.001).toFixed(2)))))
    }
    canvas.addEventListener('wheel', zoomOnWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', zoomOnWheel)
  }, [viewMode])

  const selectFaction = (faction: FactionId | 'all') => {
    setFactionFilter(faction)
    setSelectedEdgeId(null)
    if (faction !== 'all' && nodeMap.get(selectedNodeId)?.faction !== faction) {
      const first = RELATION_NODES.find((node) => node.faction === faction)
      if (first) setSelectedNodeId(first.id)
    }
  }

  const openSharedGallery = (a: string, b: string) => {
    navigate(`/gallery?tags=${encodeURIComponent(a + ',' + b)}&tagMode=all`)
  }

  const selectedTag = tagMap.get(selectedNodeId)
  const selectedChar = charMap.get(selectedNodeId)
  const selectedProfile = selectedChar?.profile ?? presetCharacterProfile(selectedNodeId)
  const selectedNodePos = nodeMap.get(selectedNodeId)

  return (
    <div className="relations-view">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">{ui.eyebrow}</div>
          <h2 className="page-title">{ui.title}</h2>
          <div className="page-sub">{ui.sub}</div>
        </div>
        <div className="page-actions">
          <div className="segmented">
            <button className={viewMode === 'graph' ? 'active' : ''} onClick={() => setViewMode('graph')}>
              {ui.graphView}
            </button>
            <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>
              {ui.listView}
            </button>
          </div>
          {viewMode === 'graph' && (
            <div className="row" style={{ gap: 4 }}>
              <button className="icon-btn" onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))} aria-label="Zoom out">
                <Icon name="minus" size={15} />
              </button>
              <button className="btn btn-soft btn-sm num" onClick={() => setZoom(1)}>
                {Math.round(zoom * 100)}%
              </button>
              <button className="icon-btn" onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))} aria-label="Zoom in">
                <Icon name="plus" size={15} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 关系类型与阵营筛选条 */}
      <div className="relations-toolbar">
        <div className="row row-wrap" style={{ gap: 6 }}>
          {(Object.keys(RELATION_KIND_META) as RelationKind[]).map((kind) => {
            const meta = RELATION_KIND_META[kind]
            const active = activeKinds.has(kind)
            return (
              <button
                key={kind}
                type="button"
                className={`chip${active ? ' active' : ''}`}
                aria-pressed={active}
                style={active ? { background: meta.color, borderColor: meta.color, color: '#ffffff' } : undefined}
                onClick={() => toggleKind(kind)}
              >
                <span className="relation-kind-dot" style={{ background: active ? '#ffffff' : meta.color }} />
                {meta.label[locale]}
              </button>
            )
          })}
        </div>
        <div className="row row-wrap" style={{ gap: 6 }}>
          <button
            type="button"
            className={`chip${factionFilter === 'all' ? ' active' : ''}`}
            aria-pressed={factionFilter === 'all'}
            onClick={() => selectFaction('all')}
          >
            {ui.allFactions}
          </button>
          {FACTIONS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip${factionFilter === f.id ? ' active' : ''}`}
              aria-pressed={factionFilter === f.id}
              onClick={() => selectFaction(f.id)}
            >
              {f.name[locale]}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'graph' ? (
        <div className="relations-stage-layout">
          <div className="panel relations-canvas-panel" ref={canvasRef}>
            <div className="relations-canvas-scroll">
              <svg
                className="relations-svg"
                viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                style={{ width: `${Math.round(zoom * 100)}%`, minWidth: 640 * zoom }}
                role="group"
                aria-label={ui.title}
              >
                <defs>
                  {(Object.keys(RELATION_KIND_META) as RelationKind[]).map((kind) => (
                    <marker
                      key={kind}
                      id={`arrow-${kind}`}
                      viewBox="0 0 10 10"
                      refX="23"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill={RELATION_KIND_META[kind].color} />
                    </marker>
                  ))}
                  {RELATION_NODES.map((node) => (
                    <clipPath key={`clip-${node.id}`} id={`clip-${node.id}`}>
                      <circle cx={node.x} cy={node.y} r="25" />
                    </clipPath>
                  ))}
                </defs>

                {/* 阵营柔和分区底色 */}
                {FACTIONS.map((f) => {
                  const dimmed = factionFilter !== 'all' && factionFilter !== f.id
                  return (
                    <g key={f.id} opacity={dimmed ? 0.25 : 1}>
                      <rect
                        x={f.zone.x}
                        y={f.zone.y}
                        width={f.zone.w}
                        height={f.zone.h}
                        rx="22"
                        fill={f.softBg}
                        stroke={f.color}
                        strokeOpacity="0.24"
                        strokeDasharray="6 6"
                      />
                      <text
                        x={f.zone.x + 18}
                        y={f.zone.y + 26}
                        fill={f.color}
                        fontSize="12.5"
                        fontWeight="700"
                        letterSpacing="0.06em"
                      >
                        {f.name[locale]}
                      </text>
                    </g>
                  )
                })}

                {/* 人物关系曲线 */}
                {visibleEdges.map((rel) => {
                  const from = nodeMap.get(rel.from)
                  const to = nodeMap.get(rel.to)
                  if (!from || !to) return null
                  const { d, mx, my } = edgePath(from.x, from.y, to.x, to.y, rel.curve ?? 0)
                  const meta = RELATION_KIND_META[rel.kind]
                  const isEdgeSelected = selectedEdgeId === rel.id
                  const isConnected =
                    !selectedEdge &&
                    (rel.from === selectedNodeId || rel.to === selectedNodeId)
                  const active = isEdgeSelected || isConnected
                  const dimmed = Boolean(selectedEdge ? !isEdgeSelected : selectedNodeId && !isConnected)
                  const shared = getPairCount(rel.from, rel.to)

                  return (
                    <g
                      key={rel.id}
                      className={`relation-edge${active ? ' is-active' : ''}${dimmed ? ' is-dim' : ''}`}
                      onClick={() => {
                        setSelectedEdgeId(rel.id)
                        setSelectedNodeId(rel.from)
                      }}
                    >
                      {/* 透明加粗点击热区 */}
                      <path d={d} fill="none" stroke="transparent" strokeWidth="14" />
                      <path
                        d={d}
                        fill="none"
                        stroke={meta.color}
                        strokeWidth={isEdgeSelected ? 3.2 : active ? 2.4 : 1.5}
                        strokeOpacity={dimmed ? 0.16 : active ? 0.92 : 0.48}
                        strokeDasharray={rel.kind === 'school' ? '5 4' : undefined}
                        markerEnd={rel.directed ? `url(#arrow-${rel.kind})` : undefined}
                      />
                      <title>{nameOf(rel.from)} · {nameOf(rel.to)} — {rel.label}</title>
                      {isEdgeSelected && (
                        <g transform={`translate(${mx}, ${my})`}>
                          <rect
                            x={-Math.min(72, rel.label.length * 6.2 + 14)}
                            y="-11"
                            width={Math.min(144, rel.label.length * 12.4 + 28)}
                            height="22"
                            rx="11"
                            className="relation-edge-pill"
                            stroke={meta.color}
                          />
                          <text
                            textAnchor="middle"
                            dy="3.5"
                            fontSize="10.5"
                            fontWeight="600"
                            fill={meta.color}
                          >
                            {rel.label}
                            {shared > 0 ? ` · ${shared}` : ''}
                          </text>
                        </g>
                      )}
                    </g>
                  )
                })}

                {/* 人物节点 */}
                {RELATION_NODES.map((node) => {
                  const tag = tagMap.get(node.id)
                  const faction = factionMap.get(node.faction)
                  const avatar = avatarOf(node.id)
                  const isSelected = !selectedEdge && selectedNodeId === node.id
                  const isHighlighted = highlightedNodes.has(node.id)
                  const factionDim = factionFilter !== 'all' && factionFilter !== node.faction
                  const dimmed = factionDim || (highlightedNodes.size > 0 && !isHighlighted)
                  const color = tag?.color ?? faction?.color ?? '#c96c82'

                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-label={nameOf(node.id)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setSelectedEdgeId(null)
                          setSelectedNodeId(node.id)
                        }
                      }}
                      className={`relation-node${isSelected ? ' is-selected' : ''}${dimmed ? ' is-dim' : ''}`}
                      onClick={() => {
                        setSelectedEdgeId(null)
                        setSelectedNodeId(node.id)
                      }}
                    >
                      {isSelected && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r="32"
                          fill={color}
                          fillOpacity="0.16"
                          stroke={color}
                          strokeWidth="1.5"
                          strokeDasharray="4 3"
                        />
                      )}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="26"
                        fill="#ffffff"
                        stroke={color}
                        strokeWidth={isSelected ? 3.2 : 2.2}
                      />
                      {avatar ? (
                        <image
                          href={avatar}
                          x={node.x - 25}
                          y={node.y - 25}
                          width="50"
                          height="50"
                          preserveAspectRatio="xMidYMid slice"
                          clipPath={`url(#clip-${node.id})`}
                        />
                      ) : (
                        <text
                          x={node.x}
                          y={node.y + 5}
                          textAnchor="middle"
                          fontSize="16"
                          fontWeight="600"
                          fill={color}
                        >
                          {nameOf(node.id).slice(0, 1)}
                        </text>
                      )}
                      <rect
                        x={node.x - 36}
                        y={node.y + 30}
                        width="72"
                        height="20"
                        rx="10"
                        className="relation-node-tag"
                      />
                      <text
                        x={node.x}
                        y={node.y + 43.5}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight={isSelected ? '700' : '600'}
                        className="relation-node-label"
                      >
                        {nameOf(node.id)}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
            <div className="relations-canvas-hint faint">{ui.clickHint}</div>
          </div>

          {/* 右侧详情检查器 */}
          <aside className="panel relations-inspector">
            {selectedEdge ? (
              <div className="relation-edge-detail">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span
                    className="badge"
                    style={{
                      background: `${RELATION_KIND_META[selectedEdge.kind].color}22`,
                      color: RELATION_KIND_META[selectedEdge.kind].color,
                    }}
                  >
                    {RELATION_KIND_META[selectedEdge.kind].label[locale]}
                  </span>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelectedEdgeId(null)}>
                    <Icon name="close" size={13} />
                  </button>
                </div>

                <div className="relation-pair-header">
                  <button className="relation-mini-person" onClick={() => { setSelectedEdgeId(null); setSelectedNodeId(selectedEdge.from) }}>
                    <SmartImage src={avatarOf(selectedEdge.from)} alt={nameOf(selectedEdge.from)} className="relation-mini-avatar" eager />
                    <span>{nameOf(selectedEdge.from)}</span>
                  </button>
                  <span className="relation-pair-arrow">{selectedEdge.directed ? '→' : '↔'}</span>
                  <button className="relation-mini-person" onClick={() => { setSelectedEdgeId(null); setSelectedNodeId(selectedEdge.to) }}>
                    <SmartImage src={avatarOf(selectedEdge.to)} alt={nameOf(selectedEdge.to)} className="relation-mini-avatar" eager />
                    <span>{nameOf(selectedEdge.to)}</span>
                  </button>
                </div>

                <h3 className="relation-detail-title">{selectedEdge.label}</h3>
                <p className="relation-detail-desc">{selectedEdge.detail}</p>

                <div className="relation-cooc-card">
                  <span className="faint">{ui.coAppearances}</span>
                  <strong className="num">{getPairCount(selectedEdge.from, selectedEdge.to)}</strong>
                </div>

                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => openSharedGallery(selectedEdge.from, selectedEdge.to)}
                >
                  <Icon name="search" size={13} />
                  {ui.viewPairDiary}
                </button>
              </div>
            ) : (
              <div className="relation-person-detail">
                <div className="relation-person-head">
                  <div className="relation-person-avatar-wrap" style={{ borderColor: selectedTag?.color }}>
                    <SmartImage
                      src={avatarOf(selectedNodeId)}
                      fallbackSrc={characterCovers.get(selectedNodeId)?.src}
                      alt={nameOf(selectedNodeId)}
                      className="relation-person-avatar"
                      eager
                    />
                  </div>
                  <div className="relation-person-meta">
                    <h3>{nameOf(selectedNodeId)}</h3>
                    <div className="faint" style={{ fontSize: 12 }}>
                      {selectedNodePos?.shortRole} · <span className="num">{soloCount.get(selectedNodeId) ?? 0}</span> {ui.appearances}
                    </div>
                    {selectedProfile?.cv && (
                      <span className="character-cv" style={{ marginTop: 4 }}>CV：{selectedProfile.cv}</span>
                    )}
                  </div>
                </div>

                {selectedProfile?.traits && (
                  <p className="relation-detail-desc">{selectedProfile.traits}</p>
                )}

                <div className="row" style={{ gap: 8 }}>
                  <button className="btn btn-soft btn-sm" onClick={() => navigate(`/gallery?tag=${selectedNodeId}`)}>
                    <Icon name="gallery" size={13} />
                    {ui.viewGallery}
                  </button>
                </div>

                <div className="divider" />

                <div className="field-label" style={{ marginBottom: 8 }}>
                  {ui.relationsTitle} ({selectedNodeRelations.length})
                </div>
                <div className="relation-list-compact">
                  {selectedNodeRelations.map((rel) => {
                    const otherId = rel.from === selectedNodeId ? rel.to : rel.from
                    const shared = getPairCount(rel.from, rel.to)
                    const meta = RELATION_KIND_META[rel.kind]
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        className="relation-item-btn"
                        onClick={() => setSelectedEdgeId(rel.id)}
                      >
                        <span className="relation-kind-dot" style={{ background: meta.color }} />
                        <div className="relation-item-main">
                          <div className="row" style={{ justifyContent: 'space-between', gap: 6 }}>
                            <strong>{nameOf(otherId)}</strong>
                            <span className="relation-item-tag" style={{ color: meta.color }}>{rel.label}</span>
                          </div>
                          <div className="faint" style={{ fontSize: 11.5 }}>
                            {rel.detail.slice(0, 46)}{rel.detail.length > 46 ? '…' : ''}
                          </div>
                        </div>
                        {shared > 0 && <span className="badge num">{shared}</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      ) : (
        <div className="relations-directory-grid">
          {visibleEdges.map((rel) => {
            const meta = RELATION_KIND_META[rel.kind]
            const shared = getPairCount(rel.from, rel.to)
            return (
              <article key={rel.id} className="panel relation-dir-card">
                <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
                  <span className="badge" style={{ background: `${meta.color}1f`, color: meta.color }}>
                    {meta.label[locale]}
                  </span>
                  {shared > 0 && (
                    <span className="faint num" style={{ fontSize: 11.5 }}>
                      {shared} {ui.coAppearances}
                    </span>
                  )}
                </div>
                <div className="relation-pair-header compact">
                  <div className="relation-mini-person">
                    <SmartImage src={avatarOf(rel.from)} alt={nameOf(rel.from)} className="relation-mini-avatar" />
                    <span>{nameOf(rel.from)}</span>
                  </div>
                  <span className="relation-pair-arrow">{rel.directed ? '→' : '↔'}</span>
                  <div className="relation-mini-person">
                    <SmartImage src={avatarOf(rel.to)} alt={nameOf(rel.to)} className="relation-mini-avatar" />
                    <span>{nameOf(rel.to)}</span>
                  </div>
                </div>
                <h3 className="relation-detail-title">{rel.label}</h3>
                <p className="relation-detail-desc">{rel.detail}</p>
                {shared > 0 && (
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    style={{ marginTop: 'auto', width: 'fit-content' }}
                    onClick={() => openSharedGallery(rel.from, rel.to)}
                  >
                    <Icon name="search" size={12} />
                    {ui.viewPairDiary}
                  </button>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
