// These pure functions also run in the static homepage before the app loads.
export function preferredLocale(saved, languages) {
  for (const candidate of [saved, ...languages]) {
    const locale = /^(zh|ja|en)/i.exec(candidate || '')?.[1]
    if (locale) return locale.toLowerCase()
  }
  return 'zh'
}

export function unpackMonth(rows) {
  return rows.map(([id, iso, publishedAt, thumb]) => ({
    id, iso, publishedAt, thumb: thumb || `images/thumb/${id}.webp`,
  }))
}

export function dailyEdition(picks, date, latest) {
  const day = date.getDate()
  const matches = picks.filter((row) => Number(row.iso.slice(8)) === day)
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + day
  return { matches, daily: matches.length ? matches[seed % matches.length] : latest }
}
