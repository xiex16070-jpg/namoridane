import type { Tag } from '../types'

export interface DailyPick {
  id: string
  thumb: string
  publishedAt: string
  iso: string
}

export interface LandingSummary {
  count: number
  monthCounts: number[]
  yearCounts: Record<string, number>
  tagged: number
  topTags: (Pick<Tag, 'id' | 'name' | 'dimensionId' | 'color'> & { uses: number })[]
  tagCount: number
  tagUses: number
  latest: DailyPick | null
}

async function readPublished<T>(file: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${file}.json`)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json() as Promise<T>
}

let summary: Promise<LandingSummary> | undefined
export function loadLanding() {
  return (summary ??= readPublished<LandingSummary>('landing').catch((error) => {
    summary = undefined
    throw error
  }))
}

const months = new Map<number, Promise<DailyPick[]>>()
export function loadDailyPicks(month: number) {
  let request = months.get(month)
  if (!request) {
    request = readPublished<DailyPick[]>(`days/${month}`).catch((error) => {
      months.delete(month)
      throw error
    })
    months.set(month, request)
  }
  return request
}

export async function randomPublishedPick(landing: LandingSummary, except?: DailyPick) {
  let excluded = -1
  if (except) {
    const month = Number(except.iso.slice(5, 7))
    const position = (await loadDailyPicks(month)).findIndex((entry) => entry.id === except.id)
    if (position >= 0)
      excluded = landing.monthCounts.slice(0, month).reduce((sum, n) => sum + n, position)
  }
  const count = landing.count - (excluded >= 0 ? 1 : 0)
  if (!count) return undefined
  let position = Math.floor(Math.random() * count)
  if (excluded >= 0 && position >= excluded) position++
  for (const [month, size] of landing.monthCounts.entries()) {
    if (position < size) return (await loadDailyPicks(month))[position]
    position -= size
  }
}
