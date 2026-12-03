import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import './relations.css'
import siteCopy from '../../data/site-copy.json'
import { useStore } from '../state/store'
import { useAdminAuth } from '../state/adminAuth'
import { useI18n } from '../i18n'
import { Icon } from '../components/Icon'
import { SmartImage } from '../components/SmartImage'
import { navigate, useRoute } from '../lib/router'
import { presetAvatarPath, presetCharacterProfile } from '../lib/constants'
import { localizedCharacterName, localizedCharacterProfile } from '../data/character-locales'
import {
  belongsToGroup,
  relationLayout,
  CHARACTER_RELATIONS,
  FACTIONS,
  RELATION_KIND_META,
  RELATION_NODES,
  type FactionId,
  type RelationKind,
} from '../data/relations'

const BASE = import.meta.env.BASE_URL
const relationDash: Partial<Record<RelationKind, string>> = { family: '8 2', club: '1 3', school: '4 4' }

function edgeGeometry(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  curve = 0,
): { d: string; midX: number; midY: number } {
  const dx = bx - ax
  const dy = by - ay
  const length = Math.hypot(dx, dy) || 1
  const cx = (ax + bx) / 2 - (dy / length) * curve
  const cy = (ay + by) / 2 + (dx / length) * curve
  // Stop at the portrait rings so arrowheads remain visible at every zoom level.
  const startLength = Math.hypot(cx - ax, cy - ay) || 1
  const endLength = Math.hypot(bx - cx, by - cy) || 1
  const startX = ax + (28 * (cx - ax)) / startLength
  const startY = ay + (28 * (cy - ay)) / startLength
  const endX = bx - (29 * (bx - cx)) / endLength
  const endY = by - (29 * (by - cy)) / endLength
  // 二次贝塞尔曲线 t=0.5 中点坐标，用于放置不透明纸底遮罩标签
  const midX = 0.25 * startX + 0.5 * cx + 0.25 * endX
  const midY = 0.25 * startY + 0.5 * cy + 0.25 * endY
  return { d: `M ${startX} ${startY} Q ${cx} ${cy} ${endX} ${endY}`, midX, midY }
}

export function RelationsView() {
  const { tags, characters, characterCovers, confirmedDiaryItems, annotations, theme } = useStore()
  const { isAuthenticated: adminSignedIn } = useAdminAuth()
  const { locale } = useI18n()
  const route = useRoute()
  const queryChar = route.query.get('char')
  const [activeKinds, setActiveKinds] = useState<Set<RelationKind>>(
    () => new Set(Object.keys(RELATION_KIND_META)),
  )
  const [factionFilter, setFactionFilter] = useState<FactionId | 'all'>('all')
  const [selectedNodeId, setSelectedNodeId] = useState(
    () =>
      (queryChar && RELATION_NODES.some((n) => n.id === queryChar) ? queryChar : '') ||
      RELATION_NODES.find((node) => node.id === 'char_oomuro_sakurako')?.id ||
      RELATION_NODES[0]?.id ||
      '',
  )
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  useEffect(() => {
    if (queryChar && RELATION_NODES.some((n) => n.id === queryChar)) {
      setSelectedEdgeId(null)
      setSelectedNodeId(queryChar)
    }
  }, [queryChar])
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph')
  const [zoom, setZoom] = useState(1)
  const canvasRef = useRef<HTMLDivElement>(null)
  const inspectorRef = useRef<HTMLElement>(null)
  const [compact, setCompact] = useState(false)
  const layout = useMemo(() => relationLayout(compact), [compact])
  const ui = siteCopy[locale].relations

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const measure = () => setCompact(canvas.clientWidth < 660)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [viewMode])

  const tagMap = useMemo(() => new Map(tags.map((tag) => [tag.id, tag])), [tags])
  const charMap = useMemo(() => new Map(characters.map((c) => [c.id, c])), [characters])
  const nodeMap = useMemo(() => new Map(layout.nodes.map((n) => [n.id, n])), [layout])
  const factionMap = useMemo(() => new Map(FACTIONS.map((f) => [f.id, f])), [])

  // 从 1,037 篇绘日记实时计算角色出场数与两两共同出场次数
  const { soloCount, pairCount } = useMemo(() => {
    const solo = new Map<string, number>()
    const pairs = new Map<string, number>()
    for (const { id } of confirmedDiaryItems) {
      const ann = annotations[id]
      const chars = (ann?.tags ?? []).filter((id) => id.startsWith('char_'))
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
      return belongsToGroup(fromNode, factionFilter) || belongsToGroup(toNode, factionFilter)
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
        next.delete(kind)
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

  const nameOf = (id: string) => localizedCharacterName(id, locale, tagMap.get(id)?.name)

  const renderAvatar = (id: string, className: string, eager = false) => {
    const src = avatarOf(id)
    if (!src) return <span className={`${className} relation-avatar-letter`} aria-hidden="true">{nameOf(id).slice(0, 1)}</span>
    return <SmartImage src={src} fallbackSrc={characterCovers.get(id)?.src} alt="" className={className} eager={eager} />
  }

  const focusInspector = () => {
    if (window.matchMedia('(max-width: 1100px)').matches) {
      requestAnimationFrame(() => inspectorRef.current?.focus())
    }
  }

  const selectPerson = (id: string) => {
    setViewMode('graph')
    setSelectedEdgeId(null)
    setSelectedNodeId(id)
    focusInspector()
  }

  const selectEdge = (id: string, from: string) => {
    setSelectedEdgeId(id)
    setSelectedNodeId(from)
    focusInspector()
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
    if (faction !== 'all' && !belongsToGroup(nodeMap.get(selectedNodeId), faction)) {
      const first = RELATION_NODES.find((node) => belongsToGroup(node, faction))
      if (first) setSelectedNodeId(first.id)
    }
  }

  const openSharedGallery = (a: string, b: string) => {
    navigate(`/gallery?tags=${encodeURIComponent(a + ',' + b)}&tagMode=all`)
  }

  const selectedTag = tagMap.get(selectedNodeId)
  const selectedChar = charMap.get(selectedNodeId)
  const selectedProfile = localizedCharacterProfile(selectedNodeId, locale, selectedChar?.profile ?? presetCharacterProfile(selectedNodeId))
  const selectedNodePos = nodeMap.get(selectedNodeId)
  const role = selectedProfile?.role

  return (
    <div className="relations-view">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">{ui.eyebrow}</div>
          <h2 className="page-title">{ui.title}</h2>
          <div className="page-sub">{ui.sub}</div>
        </div>
        <div className="page-actions">
          <div className="segmented" role="group" aria-label={ui.switchView}>
            <button aria-pressed={viewMode === 'graph'} className={viewMode === 'graph' ? 'active' : ''} onClick={() => setViewMode('graph')}>
              {ui.graphView}
            </button>
            <button aria-pressed={viewMode === 'list'} className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>
              {ui.listView}
            </button>
          </div>
          {viewMode === 'graph' && (
            <div className="row" style={{ gap: 4 }}>
              <button className="icon-btn" onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))} disabled={zoom <= 0.75} aria-label={ui.zoomOut}>
                <Icon name="minus" size={15} />
              </button>
              <button className="btn btn-soft btn-sm num" aria-label={`${ui.zoomReset} (${Math.round(zoom * 100)}%)`} onClick={() => setZoom(1)}>
                {Math.round(zoom * 100)}%
              </button>
              <button className="icon-btn" onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))} disabled={zoom >= 1.5} aria-label={ui.zoomIn}>
                <Icon name="plus" size={15} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 关系类型与阵营筛选条 */}
      <div className="relations-toolbar">
        <div className="relations-filter-row" role="group" aria-label={ui.groups}>
          <span className="relations-filter-label">{ui.groups}</span>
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
              <span className="relation-kind-dot" style={{ background: f.color }} aria-hidden="true" />
              {f.name[locale]}
            </button>
          ))}
        </div>
        <div className="relations-filter-row" role="group" aria-label={ui.kinds}>
          <span className="relations-filter-label">{ui.kinds}</span>
          {(Object.keys(RELATION_KIND_META) as RelationKind[]).map((kind) => {
            const meta = RELATION_KIND_META[kind]
            const active = activeKinds.has(kind)
            return (
              <button
                key={kind}
                type="button"
                className={`chip relation-kind-filter${active ? ' active' : ''}`}
                aria-pressed={active}
                style={{ '--kind-color': meta.color } as CSSProperties}
                onClick={() => toggleKind(kind)}
              >
                <svg width="20" height="6" viewBox="0 0 20 6" aria-hidden="true">
                  <path d="M1 3H19" fill="none" stroke="var(--kind-color)" strokeWidth="2" strokeLinecap="round" strokeDasharray={relationDash[kind]} />
                </svg>
                {meta.label[locale]}
              </button>
            )
          })}
        </div>

      </div>

      {visibleEdges.length === 0 && (
        <div className="relations-empty" role="status">
          <span>{ui.noEdges}</span>
          <button className="btn btn-soft btn-sm" onClick={() => setActiveKinds(new Set(['bond', 'family', 'club', 'school']))}>{ui.clear}</button>
        </div>
      )}
      {viewMode === 'graph' ? (
        <div className="relations-stage-layout">
          <div className="panel relations-canvas-panel" ref={canvasRef} tabIndex={-1} aria-label={ui.graphView}>
            <div className="relations-canvas-scroll">
              <svg
                className="relations-svg"
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                style={{ width: `${Math.round(zoom * 100)}%`, minWidth: 0 }}
                role="group"
                aria-label={ui.title}
              >
                <defs>
                  {/* Diagram Design primitive-sketchy：仅作用于亮色模式图形与连线，绝不过滤文字 */}
                  <filter id="relation-sketchy" x="-2%" y="-2%" width="104%" height="104%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" />
                    <feDisplacementMap in="SourceGraphic" scale="1.25" />
                  </filter>
                  {(Object.keys(RELATION_KIND_META) as RelationKind[]).map((kind) => (
                    <marker
                      key={kind}
                      id={`arrow-${kind}`}
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill={RELATION_KIND_META[kind].color} />
                    </marker>
                  ))}
                  {layout.nodes.map((node) => (
                    <clipPath key={`clip-${node.id}`} id={`clip-${node.id}`}>
                      <circle cx={node.x} cy={node.y} r="25" />
                    </clipPath>
                  ))}
                </defs>

                {/* Diagram Design 编辑部斜体手记批注（固定留白角） */}
                {!compact && (
                  <g aria-hidden="true">
                    <text x={layout.width - 18} y={24} textAnchor="end" className="relation-editorial-callout">
                      {locale === 'en'
                        ? 'Select a character or bond to trace shared diary moments'
                        : locale === 'ja'
                          ? '人物・線を選ぶと共演絵日記をたどれます'
                          : '点选人物或连线，溯源绘日记共演时刻'}
                    </text>
                  </g>
                )}

                {/* 阵营柔和分区底色（图形层可套用手绘微抖滤镜，文字位于滤镜外保持锐利） */}
                {layout.groups.map((f) => {
                  const dimmed = factionFilter !== 'all' && factionFilter !== f.id
                  return (
                    <g key={f.id} className="relation-zone" opacity={dimmed ? 0.38 : 1} style={{ color: f.color }}>
                      <rect
                        x={f.zone.x}
                        y={f.zone.y}
                        width={f.zone.w}
                        height={f.zone.h}
                        rx="16"
                        fill={f.softBg}
                        stroke={f.color}
                        strokeOpacity={factionFilter === f.id ? 0.8 : 0.25}
                        strokeWidth={factionFilter === f.id ? 2 : 1}
                        filter={theme === 'dark' ? undefined : 'url(#relation-sketchy)'}
                      />
                      <rect x={f.zone.x + 12} y={f.zone.y + 13} width="4" height="15" rx="2" fill="currentColor" />
                      <text
                        x={f.zone.x + 23}
                        y={f.zone.y + 26}
                        className="relation-zone-name"
                        fontSize={compact ? 14 : 15}
                        fontWeight="700"
                        letterSpacing="0.06em"
                      >
                        {f.name[locale]}
                      </text>
                    </g>
                  )
                })}

                {/* 人物关系曲线 */}
                <g>
                  {visibleEdges.map((rel) => {
                    const from = nodeMap.get(rel.from)
                    const to = nodeMap.get(rel.to)
                    if (!from || !to) return null
                    const { d } = edgeGeometry(from.x, from.y, to.x, to.y, rel.curve ?? 0)
                    const meta = RELATION_KIND_META[rel.kind]
                    const isEdgeSelected = selectedEdgeId === rel.id
                    const isConnected =
                      !selectedEdge &&
                      (rel.from === selectedNodeId || rel.to === selectedNodeId)
                    const active = isEdgeSelected || isConnected
                    const dimmed = Boolean(selectedEdge ? !isEdgeSelected : selectedNodeId && !isConnected)
                    const label = rel.label[locale]
                    const edgeName = `${nameOf(rel.from)} · ${nameOf(rel.to)} — ${label}`

                    return (
                      <g
                        key={rel.id}
                        className={`relation-edge${active ? ' is-active' : ''}${dimmed ? ' is-dim' : ''}`}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isEdgeSelected}
                        aria-label={edgeName}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            selectEdge(rel.id, rel.from)
                          }
                        }}
                        onClick={() => selectEdge(rel.id, rel.from)}
                      >
                        {/* 透明加粗点击热区 */}
                        <path d={d} fill="none" stroke="transparent" strokeWidth="14" />
                        <path
                          className="relation-path"
                          d={d}
                          fill="none"
                          stroke={meta.color}
                          strokeWidth={isEdgeSelected ? 3.2 : active ? 2.4 : 1.5}
                          strokeOpacity={dimmed ? 0.14 : active ? 0.92 : 0.45}
                          strokeDasharray={relationDash[rel.kind]}
                          strokeLinecap="round"
                          markerEnd={rel.directed ? `url(#arrow-${rel.kind})` : undefined}
                        />
                        {isEdgeSelected && (
                          <path
                            key={rel.id}
                            className="relation-trace"
                            d={d} pathLength="1" fill="none" stroke={meta.color}
                            strokeWidth="4" strokeLinecap="round" pointerEvents="none"
                          />
                        )}
                        <title>{edgeName}</title>
                      </g>
                    )
                  })}
                </g>

                {/* Diagram Design 不透明纸底关系遮罩标签（位于手绘滤镜外，选中连线时清晰浮现、不穿线） */}
                {selectedEdge && (() => {
                  const from = nodeMap.get(selectedEdge.from)
                  const to = nodeMap.get(selectedEdge.to)
                  if (!from || !to) return null
                  const { midX, midY } = edgeGeometry(from.x, from.y, to.x, to.y, selectedEdge.curve ?? 0)
                  const meta = RELATION_KIND_META[selectedEdge.kind]
                  const pillText = selectedEdge.label[locale]
                  const estWidth = Math.min(200, Math.max(66, pillText.length * (locale === 'en' ? 7.2 : 12.2) + 22))
                  return (
                    <g pointerEvents="none" aria-hidden="true">
                      <rect
                        x={midX - estWidth / 2}
                        y={midY - 12}
                        width={estWidth}
                        height={24}
                        rx={12}
                        className="relation-edge-mask-rect"
                        stroke={meta.color}
                      />
                      <text x={midX} y={midY + 4} textAnchor="middle" className="relation-edge-mask-text">
                        {pillText}
                      </text>
                    </g>
                  )
                })()}

                {/* 人物节点 */}
                {layout.nodes.map((node) => {
                  const tag = tagMap.get(node.id)
                  const faction = factionMap.get(node.faction)
                  const avatar = avatarOf(node.id)
                  const isSelected = !selectedEdge && selectedNodeId === node.id
                  const isHighlighted = highlightedNodes.has(node.id)
                  const inGroup = factionFilter !== 'all' && belongsToGroup(node, factionFilter)
                  const dimmed = !inGroup && !isHighlighted && highlightedNodes.size > 0
                  const fullName = nameOf(node.id)
                  const displayName = compact && locale === 'en' ? fullName.split(' ')[0] : fullName
                  const labelWidth = compact ? 78 : 116
                  const secondary = node.household?.[locale] ?? (node.otherFaction ? ui.council : '')
                  const color = tag?.color ?? faction?.color ?? '#c96c82'

                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      aria-label={fullName}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          selectPerson(node.id)
                        }
                      }}
                      className={`relation-node${isSelected ? ' is-selected' : ''}${dimmed ? ' is-dim' : ''}${isHighlighted ? ' is-linked' : ''}`}
                      onClick={() => selectPerson(node.id)}
                    >
                      <title>{fullName}</title>
                      {(isSelected || (selectedEdge && isHighlighted)) && (
                        <circle
                          className="relation-selection-ring"
                          cx={node.x}
                          cy={node.y}
                          r="32"
                          fill={color}
                          fillOpacity="0.16"
                          stroke={color}
                          strokeWidth="1.5"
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
                        x={node.x - labelWidth / 2}
                        y={node.y + 30}
                        width={labelWidth}
                        height="20"
                        rx="10"
                        className="relation-node-tag"
                      />
                      <text
                        x={node.x}
                        y={node.y + 43.5}
                        textAnchor="middle"
                        fontSize={compact ? 13 : 13.5}
                        textLength={!compact && locale === 'en' && displayName.length > 15 ? labelWidth - 8 : undefined}
                        lengthAdjust="spacingAndGlyphs"
                        fontWeight={isSelected ? '700' : '600'}
                        className="relation-node-label"
                      >
                        {displayName}
                      </text>
                      {secondary && (
                        <text className="relation-secondary-group" x={node.x} y={node.y + 64} textAnchor="middle">
                          {secondary}
                        </text>
                      )}
                    </g>
                  )
                })}
              </svg>
            </div>
            <div className="relations-canvas-hint faint">{ui.clickHint}</div>
          </div>

          {/* 右侧详情检查器 */}
          <aside className="panel relations-inspector" ref={inspectorRef} tabIndex={-1} aria-label={selectedEdge?.label[locale] ?? nameOf(selectedNodeId)}>
            {selectedEdge ? (
              <div className="relation-edge-detail" key={selectedEdge.id}>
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
                  <button className="icon-btn close-icon-btn is-compact" aria-label={ui.close} onClick={() => setSelectedEdgeId(null)}>
                    <Icon name="close" size={14} />
                  </button>
                </div>

                <div className="relation-pair-header">
                  <button className="relation-mini-person" onClick={() => selectPerson(selectedEdge.from)}>
                    {renderAvatar(selectedEdge.from, 'relation-mini-avatar', true)}
                    <span>{nameOf(selectedEdge.from)}</span>
                  </button>
                  <span className="relation-pair-arrow">{selectedEdge.directed ? '→' : '↔'}</span>
                  <button className="relation-mini-person" onClick={() => selectPerson(selectedEdge.to)}>
                    {renderAvatar(selectedEdge.to, 'relation-mini-avatar', true)}
                    <span>{nameOf(selectedEdge.to)}</span>
                  </button>
                </div>

                <h3 className="relation-detail-title">{selectedEdge.label[locale]}</h3>
                <p className="relation-detail-desc">{selectedEdge.detail[locale]}</p>

                <div className="relation-cooc-card">
                  <span className="faint">{ui.coAppearances}</span>
                  <strong className="num">{getPairCount(selectedEdge.from, selectedEdge.to)}</strong>
                </div>

                <div className="row row-wrap" style={{ gap: 8 }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => openSharedGallery(selectedEdge.from, selectedEdge.to)}
                  >
                    <Icon name="search" size={13} />
                    {ui.viewPairDiary}
                  </button>
                  {adminSignedIn && (
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => navigate(`/admin?section=edges&id=${encodeURIComponent(selectedEdge.id)}`)}
                    >
                      <Icon name="edit" size={13} />
                      {locale === 'en' ? 'Edit link' : locale === 'ja' ? '関係を編集' : '编辑此关系'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="relation-person-detail" key={selectedNodeId}>
                <div className="relation-person-head">
                  <div className="relation-person-avatar-wrap" style={{ borderColor: selectedTag?.color }}>
                    {renderAvatar(selectedNodeId, 'relation-person-avatar', true)}
                  </div>
                  <div className="relation-person-meta">
                    <h3>{nameOf(selectedNodeId)}</h3>
                    <div className="faint" style={{ fontSize: 12 }}>
                      {role && <span className="relation-person-role">{role}</span>}
                      <span className="num">{soloCount.get(selectedNodeId) ?? 0}</span> {ui.appearances}
                    </div>
                    {selectedProfile?.cv && (
                      <span className="character-cv" style={{ marginTop: 4 }}>{ui.voice} · {selectedProfile.cv}</span>
                    )}
                  </div>
                </div>

                <div className="relation-memberships" role="group" aria-label={ui.affiliations}>
                  {FACTIONS.filter((faction) => belongsToGroup(selectedNodePos, faction.id)).map((faction) => (
                    <button key={faction.id} className="chip" onClick={() => selectFaction(faction.id)}>
                      <span className="relation-kind-dot" style={{ background: faction.color }} />{faction.name[locale]}
                    </button>
                  ))}
                </div>
                {selectedProfile?.traits && (
                  <p className="relation-detail-desc">{selectedProfile.traits}</p>
                )}

                <div className="row row-wrap" style={{ gap: 8 }}>
                  <button className="btn btn-soft btn-sm" onClick={() => navigate(`/gallery?tag=${encodeURIComponent(selectedNodeId)}`)}>
                    <Icon name="gallery" size={13} />
                    {ui.viewGallery}
                  </button>
                  {adminSignedIn && (
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => navigate(`/admin?section=profile-base&id=${encodeURIComponent(selectedNodeId)}`)}
                    >
                      <Icon name="edit" size={13} />
                      {locale === 'en' ? 'Edit' : locale === 'ja' ? '編集' : '编辑资料'}
                    </button>
                  )}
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
                            <span className="relation-item-tag" style={{ color: meta.color }}>{rel.label[locale]}</span>
                          </div>
                          <div className="faint relation-item-preview">
                            {rel.detail[locale]}
                          </div>
                        </div>
                        {shared > 0 && <span className="badge num">{shared}</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            <button className="btn btn-soft btn-sm relation-back" onClick={() => {
              const selected = canvasRef.current?.querySelector<SVGGElement>('[role="button"][aria-pressed="true"]')
              const target = selected ?? canvasRef.current
              target?.focus()
            }}>{ui.back}</button>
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
                  <button className="relation-mini-person" onClick={() => selectPerson(rel.from)}>
                    {renderAvatar(rel.from, 'relation-mini-avatar')}
                    <span>{nameOf(rel.from)}</span>
                  </button>
                  <span className="relation-pair-arrow">{rel.directed ? '→' : '↔'}</span>
                  <button className="relation-mini-person" onClick={() => selectPerson(rel.to)}>
                    {renderAvatar(rel.to, 'relation-mini-avatar')}
                    <span>{nameOf(rel.to)}</span>
                  </button>
                </div>
                <h3 className="relation-detail-title">{rel.label[locale]}</h3>
                <p className="relation-detail-desc">{rel.detail[locale]}</p>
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
