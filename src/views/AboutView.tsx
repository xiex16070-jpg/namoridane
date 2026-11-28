import { useMemo } from 'react'
import { useStore } from '../state/store'
import { useI18n } from '../i18n'
import { localeTag } from '../i18n/core'
import { Icon } from '../components/Icon'
import { siteHref } from '../lib/router'
import { SITE_CONFIG, siteAttributionNote, siteContactLinks, sitePositioning } from '../site-config'

const SITE_UPDATES = [
  { key: 'reading', path: '/reader/' },
  { key: 'translations' },
  { key: 'relations', path: '/relations/' },
  { key: 'extras', path: '/extras/' },
] as const

export function AboutView() {
  const { items, tags, getDate } = useStore()
  const { t, locale } = useI18n()

  const numberFormat = useMemo(() => new Intl.NumberFormat(localeTag(locale)), [locale])

  const summary = useMemo(() => {
    let yearFrom = ''
    let yearTo = ''
    for (const item of items) {
      const iso = getDate(item).iso || item.publishedAt
      const year = iso.slice(0, 4)
      if (!year) continue
      if (!yearFrom || year < yearFrom) yearFrom = year
      if (!yearTo || year > yearTo) yearTo = year
    }
    return {
      works: items.length,
      tags: tags.length,
      characters: tags.filter((tag) => tag.dimensionId === 'character').length,
      yearFrom,
      yearTo,
    }
  }, [items, tags, getDate])

  const years =
    summary.yearFrom && summary.yearTo
      ? summary.yearFrom === summary.yearTo
        ? summary.yearFrom
        : `${summary.yearFrom} — ${summary.yearTo}`
      : '—'

  const buildTime = useMemo(() => {
    const date = new Date(__BUILD_TIME__)
    if (Number.isNaN(date.getTime())) return __BUILD_TIME__
    return new Intl.DateTimeFormat(localeTag(locale), {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Shanghai',
      timeZoneName: 'short',
    }).format(date)
  }, [locale])

  const facts: { label: string; value: string }[] = [
    { label: t('about.site.version'), value: `v${__APP_VERSION__}` },
    { label: t('about.site.buildTime'), value: buildTime },
    { label: t('about.site.works'), value: numberFormat.format(summary.works) },
    { label: t('about.site.years'), value: years },
    { label: t('about.site.characters'), value: numberFormat.format(summary.characters) },
    { label: t('about.site.tags'), value: numberFormat.format(summary.tags) },
  ]

  const contactLinks = useMemo(() => siteContactLinks(locale), [locale])
  const positioning = useMemo(() => sitePositioning(locale), [locale])
  const attribution = useMemo(() => siteAttributionNote(locale), [locale])

  return (
    <div className="about">
      <header className="about-head">
        <div className="page-eyebrow">{t('about.eyebrow')}</div>
        <h1 className="about-title">{t('about.title')}</h1>
        <p className="about-lead">{t('about.lead')}</p>
      </header>

      <section className="about-section">
        <h2 className="about-section-title">{positioning.sectionTitle}</h2>
        <div className="about-policy-grid">
          {positioning.cards.map((card) => (
            <article className="about-policy-card" key={card.id}>
              <div className="about-policy-head">
                <span className="about-policy-icon">
                  <Icon name={card.icon} size={16} />
                </span>
                <span className="about-policy-badge">{card.badge}</span>
              </div>
              <h3 className="about-policy-title">{card.title}</h3>
              <p className="about-policy-body">{card.body}</p>
              {card.linkHref && card.linkLabel && (
                <a
                  className="about-policy-link"
                  href={card.linkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{card.linkLabel}</span>
                  <Icon name="share" size={12} />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="about-section">
        <h2 className="about-section-title">{t('about.updates.title')}</h2>
        <dl className="about-updates">
          {SITE_UPDATES.map((update) => {
            const title = t(`about.updates.${update.key}.title`)
            return (
              <div key={update.key}>
                <dt>{'path' in update ? <a href={siteHref(update.path)}>{title}</a> : title}</dt>
                <dd>{t(`about.updates.${update.key}.body`)}</dd>
              </div>
            )
          })}
        </dl>
      </section>

      <section className="about-section">
        <h2 className="about-section-title">{t('about.findMe')}</h2>
        <div className="about-links">
          {contactLinks.map((link) => (
            <AboutLink
              key={link.id}
              href={link.href}
              icon={link.icon}
              label={link.label}
              desc={link.desc}
              external={link.external}
            />
          ))}
        </div>
      </section>

      <section className="about-section">
        <h2 className="about-section-title">{t('about.site.title')}</h2>
        <dl className="about-facts">
          {facts.map((fact) => (
            <div className="about-fact" key={fact.label}>
              <dt>{fact.label}</dt>
              <dd className="num">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <p className="about-note">
          {attribution.prefix}
          <a href={SITE_CONFIG.namoriInstagram} target="_blank" rel="noopener noreferrer">
            {attribution.namoriLabel}
          </a>
          {attribution.middle}
          <a href={SITE_CONFIG.originalRepository} target="_blank" rel="noopener noreferrer">
            {attribution.originalProjectLabel}
          </a>
          {attribution.suffix}
        </p>
      </section>
    </div>
  )
}

function AboutLink({
  href,
  icon,
  label,
  desc,
  external = true,
}: {
  href: string
  icon: string
  label: string
  desc: string
  external?: boolean
}) {
  return (
    <a
      className="about-link"
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      <span className="about-link-icon">
        <Icon name={icon} size={17} />
      </span>
      <span className="about-link-body">
        <span className="about-link-label">{label}</span>
        <span className="about-link-desc">{desc}</span>
      </span>
      <Icon name={external ? 'share' : 'mail'} size={14} className="about-link-arrow" />
    </a>
  )
}
