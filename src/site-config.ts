import type { Locale } from './i18n/core'

/**
 * 本站专属维护者信息与联系方式（独立文件，确保每日自动同步上游时不会被覆盖）。
 */
export const SITE_CONFIG = {
  siteUrl: 'https://xiex16070-jpg.github.io/namoridane/',
  ownerName: 'Akari Akaza',
  githubHandle: 'xiex16070-jpg',
  githubProfile: 'https://github.com/xiex16070-jpg',
  githubRepository: 'https://github.com/xiex16070-jpg/namoridane',
  contactEmail: 'xiex16070@gmail.com',
  upstreamRepository: 'https://github.com/PayayaKamo/namoridane',
  namoriInstagram: 'https://www.instagram.com/namoridane',
} as const

export interface ContactLinkItem {
  id: string
  href: string
  icon: string
  label: string
  desc: string
  external?: boolean
}

export function siteContactLinks(locale: Locale): ContactLinkItem[] {
  if (locale === 'en') {
    return [
      {
        id: 'github',
        href: SITE_CONFIG.githubProfile,
        icon: 'share',
        label: `GitHub · @${SITE_CONFIG.githubHandle}`,
        desc: `${SITE_CONFIG.ownerName} — GitHub profile & projects`,
        external: true,
      },
      {
        id: 'repository',
        href: SITE_CONFIG.githubRepository,
        icon: 'layers',
        label: 'Site repository',
        desc: 'Gentle light theme, daily upstream sync & curated data overlay',
        external: true,
      },
      {
        id: 'email',
        href: `mailto:${SITE_CONFIG.contactEmail}`,
        icon: 'mail',
        label: `Email · ${SITE_CONFIG.contactEmail}`,
        desc: 'Feedback, corrections or contact',
        external: false,
      },
    ]
  }
  if (locale === 'ja') {
    return [
      {
        id: 'github',
        href: SITE_CONFIG.githubProfile,
        icon: 'share',
        label: `GitHub · @${SITE_CONFIG.githubHandle}`,
        desc: `${SITE_CONFIG.ownerName} の GitHub プロフィールと公開リポジトリ`,
        external: true,
      },
      {
        id: 'repository',
        href: SITE_CONFIG.githubRepository,
        icon: 'layers',
        label: 'サイトのリポジトリ',
        desc: 'ライトテーマ・日次同期・ストーリー／翻訳データ補完',
        external: true,
      },
      {
        id: 'email',
        href: `mailto:${SITE_CONFIG.contactEmail}`,
        icon: 'mail',
        label: `メール · ${SITE_CONFIG.contactEmail}`,
        desc: 'お問い合わせ・ご指摘・ご連絡',
        external: false,
      },
    ]
  }
  return [
    {
      id: 'github',
      href: SITE_CONFIG.githubProfile,
      icon: 'share',
      label: `GitHub 主页 · @${SITE_CONFIG.githubHandle}`,
      desc: `${SITE_CONFIG.ownerName} 的个人主页与项目动态`,
      external: true,
    },
    {
      id: 'repository',
      href: SITE_CONFIG.githubRepository,
      icon: 'layers',
      label: '本站仓库',
      desc: '温柔亮色主题、每日上游自动同步与故事线 / 翻译补全',
      external: true,
    },
    {
      id: 'email',
      href: `mailto:${SITE_CONFIG.contactEmail}`,
      icon: 'mail',
      label: `联系邮箱 · ${SITE_CONFIG.contactEmail}`,
      desc: '问题反馈、内容勘误与交流联系',
      external: false,
    },
  ]
}

export function siteFooterLinks(locale: Locale): { label: string; href: string; external?: boolean }[] {
  if (locale === 'en') {
    return [
      { label: `GitHub (@${SITE_CONFIG.githubHandle})`, href: SITE_CONFIG.githubProfile, external: true },
      { label: 'Repository', href: SITE_CONFIG.githubRepository, external: true },
      { label: SITE_CONFIG.contactEmail, href: `mailto:${SITE_CONFIG.contactEmail}`, external: false },
    ]
  }
  if (locale === 'ja') {
    return [
      { label: `GitHub (@${SITE_CONFIG.githubHandle})`, href: SITE_CONFIG.githubProfile, external: true },
      { label: 'リポジトリ', href: SITE_CONFIG.githubRepository, external: true },
      { label: SITE_CONFIG.contactEmail, href: `mailto:${SITE_CONFIG.contactEmail}`, external: false },
    ]
  }
  return [
    { label: `GitHub 主页 (@${SITE_CONFIG.githubHandle})`, href: SITE_CONFIG.githubProfile, external: true },
    { label: '站点仓库', href: SITE_CONFIG.githubRepository, external: true },
    { label: `邮箱 · ${SITE_CONFIG.contactEmail}`, href: `mailto:${SITE_CONFIG.contactEmail}`, external: false },
  ]
}

export function siteAttributionNote(locale: Locale): {
  prefix: string
  namoriLabel: string
  middle: string
  upstreamLabel: string
  suffix: string
} {
  if (locale === 'en') {
    return {
      prefix: 'Illustrations belong to ',
      namoriLabel: 'Namori (@namoridane)',
      middle: ' (from public Instagram posts, for browsing & study only). Synced daily from upstream ',
      upstreamLabel: 'PayayaKamo/namoridane',
      suffix: ' with custom light UI, storylines, character profiles & translations.',
    }
  }
  if (locale === 'ja') {
    return {
      prefix: 'すべてのイラストの著作権は ',
      namoriLabel: 'なもり先生（@namoridane）',
      middle: ' に帰属します（Instagram 公開投稿より、閲覧・学習目的のみ）。上流リポジトリ ',
      upstreamLabel: 'PayayaKamo/namoridane',
      suffix: ' を日次同期しつつ、ライトテーマ・ストーリー・キャラ紹介・翻訳を補完しています。',
    }
  }
  return {
    prefix: '所有插画版权归原作者 ',
    namoriLabel: 'Namori（@namoridane）',
    middle: ' 所有（整理自 Instagram 公开帖文，仅供浏览、学习与临摹参考）。本站每日自动同步上游项目 ',
    upstreamLabel: 'PayayaKamo/namoridane',
    suffix: '，并独立维护温柔亮色主题、故事线、角色资料与中文译文补全。',
  }
}
