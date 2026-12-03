import { useMemo, useState } from 'react'
import { useStore } from '../state/store'
import { Icon } from '../components/Icon'
import { ArchiveLink } from '../components/ArchiveLink'
import { localizedTagName } from '../data/catalogue-locales'
import { randomPublishedPick, type DailyPick, type LandingSummary } from '../lib/landing'
import { dailyEdition } from '../lib/first-edition.mjs'
import type { Tag } from '../types'
import { parseISO, effectiveDate } from '../lib/dates'
import { navigate, openItem } from '../lib/router'
import { prefetchRoute } from '../lib/prefetch'
import { IS_PUBLIC } from '../lib/appMode'
import { useI18n } from '../i18n'

const BASE = import.meta.env.BASE_URL

export function HomeView() {
  const { index, landing, dailyPicks } = useStore()
  return IS_PUBLIC && !index && landing && dailyPicks
    ? <PublishedHome landing={landing} picks={dailyPicks} />
    : <LibraryHome />
}

function PublishedHome({ landing, picks }: { landing: LandingSummary; picks: DailyPick[] }) {
  const { t, locale } = useI18n()
  const { notify } = useStore()
  const [chosen, setChosen] = useState<DailyPick | null>(() => {
    const firstPick = document.getElementById('first-edition')?.dataset.chosenPick
    return firstPick ? JSON.parse(firstPick) as DailyPick : null
  })
  const edition = dailyEdition(picks, new Date(), landing.latest)
  const daily = chosen ?? edition.daily
  const matches = edition.matches
  const years = Object.keys(landing.yearCounts).sort()
  const topTags = landing.topTags.map((tag) => ({ ...tag, name: localizedTagName(tag, locale) }))
  const shuffle = async () => {
    if (!daily) return
    if (matches.length > 1) {
      const others = matches.filter((pick) => pick.id !== daily.id)
      setChosen(others[Math.floor(Math.random() * others.length)])
    } else {
      try {
        const pick = await randomPublishedPick(landing, daily)
        if (pick) setChosen(pick)
      } catch {
        notify(t('shell.error.boundaryTitle'), 'error')
      }
    }
  }
  return <HomeContent count={landing.count} daily={daily} shuffle={shuffle}
    stats={{ yearCount: years.length, yearFrom: years[0], yearTo: years[years.length - 1], tagged: landing.tagged }}
    yearCounts={landing.yearCounts} tagCount={landing.tagCount} tagUses={landing.tagUses} topTags={topTags} />
}

function LibraryHome() {
  const { items, annotations, tagUsage, tags, collections, confirmedDiaryItems } = useStore()
  const [dailyId, setDailyId] = useState<string | null>(null)

  /** 与今天同月同日的全部作品（年份不限），按日记日期排序 */
  const sameDayItems = useMemo(() => {
    const today = new Date()
    const month = today.getMonth() + 1
    const day = today.getDate()
    return items
      .filter((item) => {
        const d = effectiveDate(item, annotations[item.id])
        return d.month === month && d.day === day
      })
      .sort(
        (a, b) =>
          effectiveDate(a, annotations[a.id]).iso.localeCompare(effectiveDate(b, annotations[b.id]).iso) ||
          a.postIndex - b.postIndex,
      )
  }, [items, annotations])

  const dailyPick = useMemo(() => {
    if (!items.length) return undefined
    if (sameDayItems.length) {
      // 同年月同日有多张时，用本地日期作为种子轮转，保证当天多次打开结果一致
      const today = new Date()
      const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()
      return sameDayItems[seed % sameDayItems.length]
    }
    // 没有同月同日：回退到最近一张已确认绘日记
    const confirmed = [...confirmedDiaryItems].sort(
      (a, b) =>
        effectiveDate(a, annotations[a.id]).iso.localeCompare(effectiveDate(b, annotations[b.id]).iso) ||
        a.postIndex - b.postIndex,
    )
    return confirmed[confirmed.length - 1] ?? items[items.length - 1]
  }, [items, sameDayItems, confirmedDiaryItems, annotations])

  const daily = (dailyId && items.find((i) => i.id === dailyId)) || dailyPick
  const dailyDate = daily ? effectiveDate(daily, annotations[daily.id]) : null

  const yearCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const item of items) {
      const { year } = effectiveDate(item, annotations[item.id])
      if (!year) continue
      counts[year] = (counts[year] ?? 0) + 1
    }
    return counts
  }, [items, annotations])

  const stats = useMemo(() => {
    let tagged = 0
    let favorites = 0
    let pending = 0
    let confirmed = 0
    for (const item of items) {
      const ann = annotations[item.id]
      if (ann?.tags.length) tagged++
      if (ann?.favorite) favorites++
      const d = effectiveDate(item, ann)
      if (d.confirmed) confirmed++
      else pending++
    }
    const years = Object.keys(yearCounts).sort()
    return {
      tagged,
      favorites,
      pending,
      confirmed,
      yearFrom: years[0],
      yearTo: years[years.length - 1],
      yearCount: years.length,
    }
  }, [items, annotations, yearCounts])

  const topTags = useMemo(
    () =>
      [...tags]
        .filter((tag) => (tagUsage[tag.id] ?? 0) > 0)
        .sort((a, b) => (tagUsage[b.id] ?? 0) - (tagUsage[a.id] ?? 0))
        .slice(0, 8),
    [tags, tagUsage],
  )

  const shuffle = () => {
    if (!daily) return
    const pool = (sameDayItems.length > 1 ? sameDayItems : items).filter((item) => item.id !== daily.id)
    if (pool.length) setDailyId(pool[Math.floor(Math.random() * pool.length)].id)
  }
  return <HomeContent count={items.length} daily={daily && dailyDate ? { ...daily, iso: dailyDate.iso } : null}
    shuffle={shuffle} yearCounts={yearCounts} stats={stats} tagCount={tags.length}
    tagUses={Object.values(tagUsage).reduce((a, b) => a + b, 0)} collectionCount={collections.length}
    topTags={topTags.map((tag) => ({ ...tag, uses: tagUsage[tag.id] }))} />
}

interface HomeContentProps {
  count: number
  daily: (DailyPick & { shortcode?: string }) | null
  shuffle: () => void
  yearCounts: Record<string, number>
  stats: {
    yearCount: number
    yearFrom?: string
    yearTo?: string
    tagged: number
    pending?: number
    confirmed?: number
    favorites?: number
  }
  tagCount: number
  tagUses: number
  topTags: (Pick<Tag, 'id' | 'name' | 'color'> & { uses: number })[]
  collectionCount?: number
}

function HomeContent({ count, daily, shuffle, stats, yearCounts, tagCount, tagUses, topTags, collectionCount }: HomeContentProps) {
  const { t, locale } = useI18n()
  const dailyDate = daily ? parseISO(daily.iso || '0-0-0') : null
  const yearMax = Math.max(1, ...Object.values(yearCounts))
  const extraQuickDesc = {
    relations:
      locale === 'en'
        ? 'Interactive relationship map across all 20 characters'
        : locale === 'ja'
          ? '20人のつながりと共演回数を相関図でたどる'
          : '可视化浏览 20 位角色羁绊与绘日记共现次数',
  }
  const headline = t('home.hero.title')
  const titleLines = locale === 'en' ? null : headline.match(/^(.{1,8}?[、，])(.{1,9})$/u)
  const openHint = locale === 'en' ? 'View details' : locale === 'ja' ? '詳細・訳文' : '查看译文与详情'

  return (
    <div className="home edition-home">
      <section className={`edition-cover${daily && dailyDate ? '' : ' is-empty'}`} aria-labelledby="edition-title">
        <div className="edition-intro">
          <div className="edition-masthead">{t('home.hero.eyebrow')}</div>
          <h1 id="edition-title">
            <span className="sr-only">{t('home.hero.srTitle')}</span>
            {titleLines ? <><span className="edition-title-line">{titleLines[1]}</span>{titleLines[2]}</> : headline}
          </h1>
          <p>{t('home.hero.lead', { count: count.toLocaleString(locale) })}</p>
          <div className="edition-actions">
            <ArchiveLink to="/reader" className="edition-read">
              <Icon name="book" size={17} />{t('home.hero.startReading')}<Icon name="right" size={15} />
            </ArchiveLink>
            <ArchiveLink to="/calendar" className="edition-calendar">
              <Icon name="calendar" size={16} />{t('home.hero.openCalendar')}
            </ArchiveLink>
          </div>
        </div>
        {daily && dailyDate && (
          <div className="edition-desk">
            <div className="edition-date">
              <span>{t('home.daily.label')}</span>
              <time dateTime={daily.iso} aria-label={t('common.fullDate', { year: dailyDate.year, month: dailyDate.month, day: dailyDate.day })}>
                <span aria-hidden="true">{String(dailyDate.month).padStart(2, '0')}<i>/</i>{String(dailyDate.day).padStart(2, '0')}</span>
                <small aria-hidden="true">{dailyDate.year}</small>
              </time>
              <div className="edition-posted">{t('common.publishedOn', { date: daily.publishedAt })}</div>
              {!IS_PUBLIC && daily.shortcode && <small>{daily.shortcode}</small>}
            </div>
            <button type="button" className="edition-art" aria-label={`${openHint} · ${daily.iso}`} onClick={() => openItem(daily.id)}>
              <img key={daily.id} src={`${BASE}${daily.thumb}`}
                srcSet={daily.thumb.startsWith('images/thumb/') ? `${BASE}${daily.thumb} 480w, ${BASE}${daily.thumb.replace('images/thumb/', 'images/large/')} 1400w` : undefined}
                sizes="(max-width: 480px) 54vw, (max-width: 850px) 245px, 300px"
                alt={t('home.daily.imageAlt', { date: daily.iso })} width="480" height="600" decoding="async" fetchPriority="high" />
              <span className="edition-zoom" aria-hidden="true"><Icon name="expand" size={15} /></span>
            </button>
            <button type="button" className="edition-shuffle" onClick={shuffle}>
              <Icon name="shuffle" size={15} />{t('home.daily.shuffle')}
            </button>
          </div>
        )}
      </section>

      {count > 0 && (
        <section className="edition-index" aria-labelledby="edition-index-title">
          <div className="edition-section-heading"><h2 id="edition-index-title">{t('home.quick.title')}</h2>
            <ArchiveLink to="/gallery">{t('home.hero.openGallery')}<Icon name="right" size={14}/></ArchiveLink>
          </div>
          <div className="edition-links">
            <ArchiveLink className="edition-entry" to="/storylines">
              <span className="edition-entry-art edition-story-art" aria-hidden="true">
                <img src={BASE + 'images/thumb/ChMUuN8vvpf.webp'} alt="" width="132" height="165" loading="lazy" />
              </span>
              <span className="edition-entry-name">{t('shell.nav.storylines')}</span><Icon className="edition-entry-arrow" name="right" size={17}/>
            </ArchiveLink>
            <ArchiveLink className="edition-entry" to="/extras">
              <span className="edition-entry-art edition-extras-art" aria-hidden="true">
                <img src={BASE + 'extras/official/atre-spring-2021-rough-club-thumb.webp'} alt="" width="166" height="132" loading="lazy" />
              </span>
              <span className="edition-entry-name">{t('shell.page.extras.title')}</span><Icon className="edition-entry-arrow" name="right" size={17}/>
            </ArchiveLink>
            <ArchiveLink className="edition-entry" to="/characters">
              <span className="edition-entry-art edition-portrait-art" aria-hidden="true">
                {['char_akaza_akari', 'char_toshinou_kyouko', 'char_funami_yui'].map(id =>
                  <img key={id} src={BASE + 'characters/' + id + '.webp'} alt="" width="64" height="64" loading="lazy" />)}
              </span>
              <span className="edition-entry-name">{t('home.quick.characters.title')}</span><Icon className="edition-entry-arrow" name="right" size={17}/>
            </ArchiveLink>
          </div>
        </section>
      )}
      {!count && (
        <div className="excluded-banner">
          {IS_PUBLIC ? (
            <div>
              <strong>{t('home.empty.publicTitle')}</strong>
              <span>{t('home.empty.publicHint')}</span>
            </div>
          ) : (
            <div>
              <strong>{t('home.empty.localTitle')}</strong>
              <span>
                {t('home.empty.localHintBefore')}
                <code>npm run import -- "&lt;解压目录&gt;"</code>
                {t('home.empty.localHintAfterImport')}
                <code>npm run data</code>
                {t('home.empty.localHintAfterData')}
                <code>npm run dev</code>
                {t('home.empty.localHintAfterDev')}
              </span>
            </div>
          )}
        </div>
      )}

      <section className="stat-grid edition-stats">
        <StatCard
          icon="gallery"
          label={t('home.stats.total')}
          value={String(count)}
          hint={t('home.stats.totalHint')}
        />
        <StatCard
          icon="calendar"
          label={t('home.stats.years')}
          value={`${stats.yearCount}`}
          hint={`${stats.yearFrom} — ${stats.yearTo}`}
        />
        <StatCard
          icon="tag"
          label={t('home.stats.tagged')}
          value={String(stats.tagged)}
          hint={t('home.stats.taggedHint', {
            count: tagCount,
            uses: tagUses,
          })}
        />
        {!IS_PUBLIC && (
          <>
            <StatCard
              icon="check"
              label={t('home.stats.pending')}
              value={String(stats.pending)}
              hint={t('home.stats.pendingHint', { count: stats.confirmed ?? 0 })}
              accent={(stats.pending ?? 0) > 0}
            />
            <StatCard
              icon="heart"
              label={t('common.favorite')}
              value={String(stats.favorites)}
              hint={t('home.stats.favoritesHint')}
            />
            <StatCard
              icon="folder"
              label={t('common.collections')}
              value={String(collectionCount)}
              hint={t('home.stats.collectionsHint')}
            />
          </>
        )}
      </section>

      <section className="home-grid">
        <div className="panel">
          <div className="panel-head">
            <h3>{t('home.years.title')}</h3>
            {!IS_PUBLIC && (
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/stats')}>
                {t('home.years.viewStats')}
                <Icon name="right" size={13} />
              </button>
            )}
          </div>
          <div className="year-bars">
            {Object.entries(yearCounts)
              .sort()
              .map(([year, count]) => (
                <button
                  key={year}
                  className="year-bar"
                  onClick={() => navigate(`/gallery?year=${year}`)}
                  title={t('home.years.barTitle', { year, count })}
                >
                  <span className="year-name num">{year}</span>
                  <span className="year-track">
                    <span className="year-fill" style={{ width: `${(count / yearMax) * 100}%` }} />
                  </span>
                  <span className="year-count num">{count}</span>
                </button>
              ))}
          </div>
          {topTags.length > 0 && (
            <>
              <div className="divider" />
              <div className="panel-head">
                <h3>{t('home.topTags.title')}</h3>
                {!IS_PUBLIC && (
                  <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tags')}>
                    {t('home.topTags.manage')}
                  </button>
                )}
              </div>
              <div className="row row-wrap" style={{ gap: 6 }}>
                {topTags.map((tag) => (
                  <button
                    key={tag.id}
                    className="tag-pill"
                    style={{ ['--tag-color' as string]: tag.color, cursor: 'pointer' }}
                    onClick={() => navigate(`/gallery?tag=${tag.id}`)}
                  >
                    {tag.name}
                    <span style={{ opacity: 0.65 }}>{tag.uses}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>{t('shell.nav.browse')}</h3>
          </div>
          <div className="quick-grid">
            <QuickCard
              icon="calendar"
              title={t('home.quick.calendar.title')}
              desc={t('home.quick.calendar.desc')}
              to="/calendar"
            />
            <QuickCard
              icon="gallery"
              title={t('home.quick.gallery.title')}
              desc={t('home.quick.gallery.desc')}
              to="/gallery"
            />
            <QuickCard
              icon="network"
              title={t('shell.page.relations.title')}
              desc={extraQuickDesc.relations}
              to="/relations"
            />
            {!IS_PUBLIC && (
              <>
                <QuickCard
                  icon="check"
                  title={t('home.quick.review.title')}
                  desc={t('home.quick.review.desc')}
                  to="/review"
                />
                <QuickCard
                  icon="folder"
                  title={t('home.quick.collections.title')}
                  desc={t('home.quick.collections.desc')}
                  to="/collections"
                />
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: string
  label: string
  value: string
  hint: string
  accent?: boolean
}) {
  return (
    <div className={`stat-card${accent ? ' accent' : ''}`}>
      <div className="stat-top">
        <span className="stat-icon">
          <Icon name={icon} size={16} />
        </span>
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value num">
        {value}
      </div>
      <div className="stat-hint">{hint}</div>
    </div>
  )
}

function QuickCard({ icon, title, desc, to }: { icon: string; title: string; desc: string; to: string }) {
  return (
    <button
      className="quick-card"
      onPointerEnter={() => prefetchRoute(to)}
      onFocus={() => prefetchRoute(to)}
      onClick={() => navigate(to)}
    >
      <span className="quick-icon">
        <Icon name={icon} size={18} />
      </span>
      <span className="quick-text">
        <span className="quick-title">{title}</span>
        <span className="quick-desc">{desc}</span>
      </span>
      <Icon name="right" size={14} className="quick-arrow" />
    </button>
  )
}
