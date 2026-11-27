import type { Locale } from './i18n/core'

/**
 * 本站专属维护者信息、项目定位与许可说明（独立文件，确保每日自动同步上游时不会被覆盖）。
 */
export const SITE_CONFIG = {
  siteUrl: 'https://xiex16070-jpg.github.io/namoridane/',
  ownerName: 'Akari Akaza',
  githubHandle: 'xiex16070-jpg',
  githubProfile: 'https://github.com/xiex16070-jpg',
  githubRepository: 'https://github.com/xiex16070-jpg/namoridane',
  licenseUrl: 'https://github.com/xiex16070-jpg/namoridane/blob/main/LICENSE',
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
        desc: 'Gentle light & twilight dark theme, daily upstream sync & curated overlay',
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
        desc: 'ライト／ダークテーマ・日次同期・ストーリー／翻訳データ補完',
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
      desc: '温柔亮色 / 夜间护眼主题、每日上游自动同步与故事线 / 译文补全',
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

export function sitePositioning(locale: Locale): SitePositioningBlock {
  if (locale === 'en') {
    return {
      sectionTitle: 'Project Positioning & Licensing',
      cards: [
        {
          id: 'positioning',
          icon: 'spark',
          badge: 'Non-profit Fan Archive',
          title: 'Community-Enhanced Derivative Site',
          body: 'A non-profit fan curation & UI refinement fork synced daily from PayayaKamo/namoridane. Independently maintains the gentle sketchbook light/dark visual system, 10 storylines, 20 character profiles, multi-dimensional tags, and 579 Chinese caption translations.',
          linkLabel: 'Upstream PayayaKamo/namoridane',
          linkHref: SITE_CONFIG.upstreamRepository,
        },
        {
          id: 'license',
          icon: 'layers',
          badge: 'MIT License (Code Only)',
          title: 'Open Source Code Permission',
          body: 'The site source code is released under the MIT License (Copyright © 2026 PayayaKamo). Forking, modifying, derivative development, public deployment and sharing of the code are permitted provided the original MIT copyright notice is retained.',
          linkLabel: 'View LICENSE file',
          linkHref: SITE_CONFIG.licenseUrl,
        },
        {
          id: 'copyright',
          icon: 'info',
          badge: '© Namori (@namoridane)',
          title: 'Illustration Copyright Boundary',
          body: 'All diary illustrations belong strictly to Namori and are NOT covered by the MIT License. This site is strictly for non-commercial browsing, study, and drawing reference—commercial use or redistribution of original artwork is prohibited.',
          linkLabel: 'Namori on Instagram',
          linkHref: SITE_CONFIG.namoriInstagram,
        },
      ],
    }
  }
  if (locale === 'ja') {
    return {
      sectionTitle: 'プロジェクトの位置づけとライセンス',
      cards: [
        {
          id: 'positioning',
          icon: 'spark',
          badge: '非営利ファンアーカイブ',
          title: '有志による派生・補完サイト',
          body: '上流プロジェクト PayayaKamo/namoridane を日次自動同期しながら、手帖風ライト／ナイトダークUI、ストーリー10本、キャラクター20名のプロフィール、多次元タグ、中国語翻訳579件を独自に整備している非営利の閲覧・学習サイトです。',
          linkLabel: '上流 PayayaKamo/namoridane',
          linkHref: SITE_CONFIG.upstreamRepository,
        },
        {
          id: 'license',
          icon: 'layers',
          badge: 'MIT License（コードのみ）',
          title: 'ソースコードの利用条件',
          body: 'サイトのソースコードは上流の MIT License（Copyright © 2026 PayayaKamo）に従います。元の著作権表示とライセンス条文を保持する限り、Fork・改変・二次開発・公開デプロイおよび紹介が許可されています。',
          linkLabel: 'LICENSE 全文を見る',
          linkHref: SITE_CONFIG.licenseUrl,
        },
        {
          id: 'copyright',
          icon: 'info',
          badge: '© なもり（@namoridane）',
          title: 'イラスト著作権の範囲',
          body: '収録されているすべての絵日記イラストの著作権は原作者なもり先生に帰属し、MIT ライセンスの対象外です。個人の閲覧・学習・模写参考のみを目的としており、商用利用や原画の再配布は禁止されています。',
          linkLabel: 'なもり先生 Instagram',
          linkHref: SITE_CONFIG.namoriInstagram,
        },
      ],
    }
  }
  return {
    sectionTitle: '项目定位与许可声明',
    cards: [
      {
        id: 'positioning',
        icon: 'spark',
        badge: '非营利同好二次整理站',
        title: '本站项目定位',
        body: '本站是基于上游开源项目 PayayaKamo/namoridane 衍生维护的非营利同好浏览与整理站点：每日自动同步上游画作与数据更新，同时独立维护温柔手账亮色 / 护眼暗色视觉体验、10 条精选故事线、20 位角色资料、多维标签与 579 条原文案中文译文补全。',
        linkLabel: '查看上游 PayayaKamo/namoridane',
        linkHref: SITE_CONFIG.upstreamRepository,
      },
      {
        id: 'license',
        icon: 'layers',
        badge: 'MIT License · 仅限源码',
        title: '代码开源许可与二次创作',
        body: '站点源代码遵循上游 MIT 许可证（Copyright © 2026 PayayaKamo），允许自由 Fork、修改代码、二次创作界面与功能，并公开部署及对外分享介绍；使用或再发布代码时需保留原始 MIT 版权与许可声明。',
        linkLabel: '查看仓库 LICENSE 全文',
        linkHref: SITE_CONFIG.licenseUrl,
      },
      {
        id: 'copyright',
        icon: 'info',
        badge: '© Namori（@namoridane）',
        title: '插画版权与使用边界',
        body: '站内收录的全部绘日记插画及原图版权均归原作者 Namori（なもり）所有，不在 MIT 许可证授权范围内。本站仅供个人与同好非营利浏览、检索与临摹学习，严禁任何商业用途或二次打包分发原图。',
        linkLabel: '前往 Namori 的 Instagram',
        linkHref: SITE_CONFIG.namoriInstagram,
      },
    ],
  }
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
      middle: ' (from public Instagram posts, for non-commercial browsing & study only). Synced daily from upstream ',
      upstreamLabel: 'PayayaKamo/namoridane',
      suffix: ' (MIT License, code only) with custom themes, storylines, character profiles & translations.',
    }
  }
  if (locale === 'ja') {
    return {
      prefix: 'すべてのイラストの著作権は ',
      namoriLabel: 'なもり先生（@namoridane）',
      middle: ' に帰属します（Instagram 公開投稿より、非営利の閲覧・学習目的のみ）。上流リポジトリ ',
      upstreamLabel: 'PayayaKamo/namoridane',
      suffix: '（コードのみ MIT License）を日次同期しつつ、テーマ・ストーリー・キャラ紹介・翻訳を補完しています。',
    }
  }
  return {
    prefix: '所有插画版权归原作者 ',
    namoriLabel: 'Namori（@namoridane）',
    middle: ' 所有（整理自 Instagram 公开帖文，仅供非营利浏览、学习与临摹参考）。本站每日自动同步上游项目 ',
    upstreamLabel: 'PayayaKamo/namoridane',
    suffix: '（源码采用 MIT 许可，不含原图），并独立维护亮/暗双主题、故事线、角色资料与中文译文补全。',
  }
}
