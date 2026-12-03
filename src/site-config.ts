import copy from '../data/site-copy.json'
import { interpolate, type Locale } from './i18n/core'

/** 本站维护者信息、项目定位与许可说明。 */
export const SITE_CONFIG = {
  ...copy.settings,
  siteUrl: import.meta.env.VITE_PUBLIC_SITE_URL as string,
} as const

interface FooterLink {
  href: string
  label: string
  external?: boolean
}

export interface ContactLinkItem extends FooterLink {
  id: string
  icon: string
  desc: string
}

export interface PolicyCardItem {
  id: string
  icon: string
  badge: string
  title: string
  body: string
  linkLabel?: string
  linkHref?: string
}

export interface SitePositioningBlock {
  sectionTitle: string
  cards: PolicyCardItem[]
}

interface SiteInformation {
  contacts: ContactLinkItem[]
  footer: FooterLink[]
  positioning: SitePositioningBlock
  attribution: { prefix: string; namoriLabel: string; suffix: string }
}

function information(locale: Locale): SiteInformation {
  return copy[locale].site
}

function siteText(text: string) {
  return interpolate(text, SITE_CONFIG)
}

export function siteContactLinks(locale: Locale): ContactLinkItem[] {
  return information(locale).contacts.map((link) => ({
    ...link,
    label: siteText(link.label),
    href: siteText(link.href),
    desc: siteText(link.desc),
  }))
}

export function sitePositioning(locale: Locale): SitePositioningBlock {
  const block = information(locale).positioning
  return {
    sectionTitle: siteText(block.sectionTitle),
    cards: block.cards.map((card) => ({
      ...card,
      title: siteText(card.title),
      badge: siteText(card.badge),
      body: siteText(card.body),
      linkLabel: card.linkLabel && siteText(card.linkLabel),
      linkHref: card.linkHref && siteText(card.linkHref),
    })),
  }
}

export function siteFooterLinks(locale: Locale): FooterLink[] {
  return information(locale).footer.map((link) => ({
    ...link,
    label: siteText(link.label),
    href: siteText(link.href),
  }))
}

export function siteAttributionNote(locale: Locale) {
  const note = information(locale).attribution
  return { prefix: siteText(note.prefix), namoriLabel: siteText(note.namoriLabel), suffix: siteText(note.suffix) }
}
