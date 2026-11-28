/**
 * 本地增量补全叠加层（data/overlay.json）。
 *
 * 设计目的：
 * - 不直接修改上游 data/public.json，保证每日自动同步上游时零合并冲突；
 * - 在构建公开种子（userdata.seed.json）时自动把本地补全的故事线、角色资料、
 *   多维度标签、原文案翻译与日期修正合并进去；
 * - 遵循“上游优先补充”原则：若上游后续补齐了同一条翻译、角色资料或故事线，
 *   优先保留上游已填内容，本地叠加层只补全上游仍为空的部分。
 */
import crypto from 'node:crypto'

function hasNonEmptyProfile(profile) {
  return Boolean(profile && (profile.cv?.trim() || profile.role?.trim() || profile.traits?.trim()))
}

function hasTranslationContent(translation) {
  return Boolean(translation?.slots?.some((slot) => typeof slot?.text === 'string' && slot.text.trim()))
}

export function applyPublicOverlay(baseData, overlay) {
  if (!overlay || typeof overlay !== 'object') return baseData

  const next = structuredClone(baseData)
  const existingTagIds = new Set((next.tags ?? []).map((tag) => tag.id))

  // 1. 合并额外维度标签（scene / mood / element 等），避免与上游重名重复
  if (Array.isArray(overlay.tags)) {
    next.tags = [...(next.tags ?? [])]
    for (const tag of overlay.tags) {
      if (!tag?.id || existingTagIds.has(tag.id)) continue
      next.tags.push(tag)
      existingTagIds.add(tag.id)
    }
  }

  // 2. 补全角色简介（CV / 身份 / 特点）：按字段补齐，不覆盖上游已填字段
  if (overlay.characters && typeof overlay.characters === 'object') {
    const byId = new Map((next.characters ?? []).map((character) => [character.id, character]))
    next.characters = [...(next.characters ?? [])]
    for (const [id, profile] of Object.entries(overlay.characters)) {
      if (!hasNonEmptyProfile(profile)) continue
      const existing = byId.get(id)
      if (existing) {
        existing.profile = {
          cv: existing.profile?.cv?.trim() || profile.cv || '',
          role: existing.profile?.role?.trim() || profile.role || '',
          traits: existing.profile?.traits?.trim() || profile.traits || '',
        }
      } else {
        const created = {
          id,
          profile: {
            cv: profile.cv || '',
            role: profile.role || '',
            traits: profile.traits || '',
          },
          createdAt: overlay.updatedAt || new Date().toISOString(),
        }
        next.characters.push(created)
        byId.set(id, created)
      }
    }
  }

  // 3. 补全故事线：若上游尚未包含相同 id，则追加发布故事线
  if (Array.isArray(overlay.storylines)) {
    next.storylines = [...(next.storylines ?? [])]
    const existingStoryIds = new Set(next.storylines.map((story) => story.id))
    for (const story of overlay.storylines) {
      if (!story?.id || existingStoryIds.has(story.id)) continue
      next.storylines.push(story)
      existingStoryIds.add(story.id)
    }
  }

  // 4. 逐条目应用日期修正、多维标签与原文案中文翻译
  next.items = { ...(next.items ?? {}) }

  if (overlay.dateFixes && typeof overlay.dateFixes === 'object') {
    for (const [id, fixedDate] of Object.entries(overlay.dateFixes)) {
      const ann = next.items[id]
      if (!ann || !fixedDate?.year || !fixedDate?.month || !fixedDate?.day) continue
      ann.date = {
        year: Number(fixedDate.year),
        month: Number(fixedDate.month),
        day: Number(fixedDate.day),
        confirmed: Boolean(fixedDate.confirmed),
        source: fixedDate.source || 'manual',
      }
    }
  }

  if (overlay.itemTags && typeof overlay.itemTags === 'object') {
    for (const [id, tagList] of Object.entries(overlay.itemTags)) {
      const ann = next.items[id]
      if (!ann || !Array.isArray(tagList)) continue
      const merged = new Set(Array.isArray(ann.tags) ? ann.tags : [])
      for (const tagId of tagList) {
        if (existingTagIds.has(tagId)) merged.add(tagId)
      }
      ann.tags = [...merged]
    }
  }

  if (overlay.translations && typeof overlay.translations === 'object') {
    for (const [id, trans] of Object.entries(overlay.translations)) {
      const ann = next.items[id]
      if (!ann || !hasTranslationContent(trans)) continue
      const upstream = ann.translation
      const slots = new Map((upstream?.slots ?? []).map((slot) => [slot.lang, slot]))
      for (const slot of trans.slots) {
        if (!slots.get(slot.lang)?.text?.trim() && slot.text?.trim()) slots.set(slot.lang, { ...slot })
      }
      ann.translation = {
        ...upstream,
        source: upstream?.source?.trim() || trans.source || '',
        slots: [...slots.values()],
        updatedAt: upstream?.updatedAt || trans.updatedAt || overlay.updatedAt || new Date().toISOString(),
      }
    }
  }

  return next
}

export function overlayFingerprint(overlay) {
  if (!overlay) return ''
  return crypto.createHash('sha1').update(JSON.stringify(overlay)).digest('hex').slice(0, 8)
}
