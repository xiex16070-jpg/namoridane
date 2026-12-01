/**
 * 《摇曳百合》《大室家》全 20 位预置角色阵营与人物关系网定义。
 *
 * 年级与班级：东京电视台角色资料，以及绘日记中的校内广播、运动服与水桶标记。
 * https://www.tv-tokyo.co.jp/anime/yuruyuri2/sp/chara/index.html
 * https://www.instagram.com/p/Ck0cFofvMob/ （京子）
 * https://www.instagram.com/p/CT4azY_FKR8/ （绫乃）
 * https://www.instagram.com/p/ChHWMjoP2Ec/ （灯里）
 * 姐妹与朋友的互动取自作者绘日记：
 * https://www.instagram.com/p/CQD-qnqtqQI/ （千夏与友子）
 * https://www.instagram.com/p/CRl2v3pNdaw/ （友子与茜）
 * 七森中的四位教师见漫画官方编辑部介绍，任课科目见同日的资料整理。
 * https://x.com/yryr_yhc/status/1287409527432736769
 * https://note.com/nskkmr/n/nad59b1b99845
 */

import relationships from '../../data/relationships.json'
import type { Locale } from '../i18n/core'

export type FactionId = string
export type RelationKind = string
type Localized = Record<Locale, string>
interface Zone { x: number; y: number; w: number; h: number }

export interface FactionDef {
  id: FactionId
  name: Localized
  color: string
  softBg: string
  zone: Zone
}

export interface RelationNodePos {
  id: string
  faction: FactionId
  otherFaction?: FactionId
  household?: Localized
  x: number
  y: number
}

export interface CharacterRelation {
  id: string
  from: string
  to: string
  kind: RelationKind
  directed?: boolean
  label: Localized
  detail: Localized
  curve?: number
}

export const FACTIONS = relationships.factions as FactionDef[]
export const RELATION_NODES = relationships.nodes as RelationNodePos[]

export function belongsToGroup(node: RelationNodePos | undefined, group: FactionId) {
  return node?.faction === group || node?.otherFaction === group
}

// On narrow screens each group gets its own row. The same single node represents
// Sakurako in both layouts, so council and family links always meet at her portrait.
export function relationLayout(compact: boolean) {
  if (!compact) return { width: 1060, height: 680, groups: FACTIONS, nodes: RELATION_NODES }
  const groups = FACTIONS.map((group, index) => ({
    ...group, zone: { x: 8, y: 8 + index * 145, w: 424, h: 135 },
  }))
  const nodes = groups.flatMap((group) => {
    const members = RELATION_NODES.filter((node) => node.faction === group.id)
    return members.map((node, index) => ({
      ...node,
      x: group.zone.x + ((index + 0.5) * group.zone.w) / members.length,
      y: group.zone.y + 65 + (index % 2) * 5,
    }))
  })
  return { width: 440, height: Math.max(145 * groups.length + 5, 145), groups, nodes }
}

export const RELATION_KIND_META: Record<RelationKind, { label: Localized; color: string }> = relationships.kinds
export const CHARACTER_RELATIONS = relationships.edges as CharacterRelation[]
