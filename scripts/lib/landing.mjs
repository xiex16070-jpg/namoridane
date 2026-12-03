import fs from 'node:fs/promises'
import path from 'node:path'

// The homepage needs only this month's daily picks and totals. Full search, story
// and translation records stay in the catalogue used by the rest of the site.
export async function writeLandingData(directory, index, seed) {
  const months = Array.from({ length: 13 }, () => [])
  const yearCounts = {}
  const tagUsage = {}
  let tagged = 0
  let latest = null
  let last = null
  for (const item of index.items) {
    const annotation = seed.items[item.id]
    if (annotation?.excluded || annotation?.deleted) continue
    const date = annotation?.date
    const iso = date
      ? [date.year, String(date.month).padStart(2, '0'), String(date.day).padStart(2, '0')].join(
          '-',
        )
      : ''
    const pick = {
      id: item.id,
      thumb: item.thumb,
      publishedAt: item.publishedAt,
      iso,
      postIndex: item.postIndex,
    }
    months[date?.month ?? 0].push(pick)
    last = pick
    if (annotation?.reviewed && (!latest || byDate(latest, pick) <= 0)) latest = pick
    const year = item.publishedAt.slice(0, 4)
    yearCounts[year] = (yearCounts[year] ?? 0) + 1
    if (annotation?.tags.length) tagged++
    for (const id of annotation?.tags ?? []) tagUsage[id] = (tagUsage[id] ?? 0) + 1
  }
  const topTags = seed.tags
    .filter((tag) => tagUsage[tag.id])
    .sort((a, b) => tagUsage[b.id] - tagUsage[a.id])
    .slice(0, 8)
    .map(({ id, name, dimensionId, color }) => ({
      id,
      name,
      dimensionId,
      color,
      uses: tagUsage[id],
    }))
  const monthCounts = months.map((list) => list.length)
  const summary = {
    count: monthCounts.reduce((a, b) => a + b, 0),
    monthCounts,
    yearCounts,
    tagged,
    topTags,
    tagCount: seed.tags.length,
    tagUses: Object.values(tagUsage).reduce((a, b) => a + b, 0),
    latest: latest ?? last,
  }
  await fs.mkdir(path.join(directory, 'days'), { recursive: true })
  await Promise.all(
    months.map((list, month) =>
      fs.writeFile(
        path.join(directory, 'days', `${month}.json`),
        JSON.stringify(
          list
            .sort(byDate)
            .map(({ id, thumb, publishedAt, iso }) => ({ id, thumb, publishedAt, iso })),
        ),
      ),
    ),
  )
  await fs.writeFile(path.join(directory, 'landing.json'), JSON.stringify(summary))
}

function byDate(left, right) {
  return left.iso.localeCompare(right.iso) || left.postIndex - right.postIndex
}
