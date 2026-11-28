import type { Locale } from './i18n/core'

/** 本站维护者信息、项目定位与许可说明。 */
export const SITE_CONFIG = {
  siteUrl: 'https://xiex16070-jpg.github.io/namoridane/',
  ownerName: 'Akari Akaza',
  githubHandle: 'xiex16070-jpg',
  githubProfile: 'https://github.com/xiex16070-jpg',
  githubRepository: 'https://github.com/xiex16070-jpg/namoridane',
  licenseUrl: 'https://github.com/xiex16070-jpg/namoridane/blob/main/LICENSE',
  contactEmail: 'xiex16070@gmail.com',
  originalRepository: 'https://github.com/PayayaKamo/namoridane',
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
        desc: 'Source code and archive data for this site',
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
        desc: 'サイトのソースコードとアーカイブデータ',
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
      desc: '本站的源码与收录数据',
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
      sectionTitle: 'About the archive and its licenses',
      cards: [
        {
          id: 'positioning',
          icon: 'spark',
          badge: 'Nonprofit fan archive',
          title: 'Independent maintenance',
          body: `This site is independently maintained by ${SITE_CONFIG.ownerName} (@${SITE_CONFIG.githubHandle}). Changes to the site and its archive are managed in this site’s own repository.`,
          linkLabel: 'View this site’s repository',
          linkHref: SITE_CONFIG.githubRepository,
        },
        {
          id: 'license',
          icon: 'layers',
          badge: 'MIT License (Code Only)',
          title: 'Source code license',
          body: 'The site source code is released under the MIT License (Copyright © 2026 PayayaKamo). Forking, modifying, derivative development, public deployment and sharing of the code are permitted provided the original MIT copyright notice is retained.',
          linkLabel: 'View LICENSE file',
          linkHref: SITE_CONFIG.licenseUrl,
        },
        {
          id: 'copyright',
          icon: 'info',
          badge: '© Namori (@namoridane)',
          title: 'Artwork credits',
          body: 'Namori holds the copyright to the illustrated diary. Manga covers, collaborations and animation artwork carry their own credits on the artwork pages. The archive presents these images for personal, non-commercial browsing and study.',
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
          title: '個人運営について',
          body: `このサイトは ${SITE_CONFIG.ownerName}（@${SITE_CONFIG.githubHandle}）が独立して運営しています。機能や収録内容の更新は、当サイトのリポジトリで管理しています。`,
          linkLabel: '当サイトのリポジトリを見る',
          linkHref: SITE_CONFIG.githubRepository,
        },
        {
          id: 'license',
          icon: 'layers',
          badge: 'MIT License（コードのみ）',
          title: 'ソースコードの利用条件',
          body: 'サイトのソースコードは MIT License（Copyright © 2026 PayayaKamo）で公開されています。コードの利用や再配布の際には、元の著作権表示とライセンス条文を保持してください。',
          linkLabel: 'LICENSE 全文を見る',
          linkHref: SITE_CONFIG.licenseUrl,
        },
        {
          id: 'copyright',
          icon: 'info',
          badge: '© なもり（@namoridane）',
          title: 'イラスト著作権の範囲',
          body: '絵日記の著作権はなもり先生に帰属します。単行本の表紙やコラボイラスト、アニメの関連ビジュアルは、各作品の出典とクレジットをご覧ください。画像は個人による非営利の閲覧・学習のために掲載しています。',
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
        badge: '非营利同好档案',
        title: '独立维护',
        body: `本站由 ${SITE_CONFIG.ownerName}（@${SITE_CONFIG.githubHandle}）独立维护。网站功能和收录内容的更新均由本站仓库管理。`,
        linkLabel: '查看本站仓库',
        linkHref: SITE_CONFIG.githubRepository,
      },
      {
        id: 'license',
        icon: 'layers',
        badge: 'MIT License · 仅限源码',
        title: '代码开源许可与二次创作',
        body: '站点源代码采用 MIT 许可证（Copyright © 2026 PayayaKamo）。使用、修改或再分发源码时需保留原始版权与许可声明。',
        linkLabel: '查看仓库 LICENSE 全文',
        linkHref: SITE_CONFIG.licenseUrl,
      },
      {
        id: 'copyright',
        icon: 'info',
        badge: '© Namori（@namoridane）',
        title: '插画版权与使用边界',
        body: '绘日记插画的著作权归原作者 Namori（なもり）所有。漫画封面、合作插画和动画宣传图的来源与署名请见各作品详情。本站收录的图像仅供个人非营利浏览与学习。',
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
  originalProjectLabel: string
  suffix: string
} {
  if (locale === 'en') {
    return {
      prefix: 'The illustrated diary is by ',
      namoriLabel: 'Namori (@namoridane)',
      middle: ' and was originally shared in the artist’s public Instagram posts. This site began with the open-source project ',
      originalProjectLabel: 'PayayaKamo/namoridane',
      suffix: '.',
    }
  }
  if (locale === 'ja') {
    return {
      prefix: '絵日記は',
      namoriLabel: 'なもり先生（@namoridane）',
      middle: 'がInstagramで公開した作品です。当サイトはオープンソースプロジェクト ',
      originalProjectLabel: 'PayayaKamo/namoridane',
      suffix: ' をもとに開発されました。',
    }
  }
  return {
    prefix: '绘日记插画由 ',
    namoriLabel: 'Namori（@namoridane）',
    middle: ' 在 Instagram 公开发布。本站最初基于开源项目 ',
    originalProjectLabel: 'PayayaKamo/namoridane',
    suffix: ' 开发。',
  }
}
