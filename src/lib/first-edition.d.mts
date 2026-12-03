import type { DailyPick } from './landing'

export function preferredLocale(saved: string | null, languages: readonly string[]): 'zh' | 'ja' | 'en'
export function unpackMonth(rows: [string, string, string, string?][]): DailyPick[]
export function dailyEdition(picks: DailyPick[], date: Date, latest: DailyPick | null): { matches: DailyPick[]; daily: DailyPick | null }
