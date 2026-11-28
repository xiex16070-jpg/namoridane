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
          badge: 'Non-profit Fan Archive',
          title: 'A fan-maintained diary archive',
          body: 'This non-profit archive builds on PayayaKamo/namoridane and syncs with the upstream project daily. The site adds themed reading lists, character profiles, artwork sources and translations.',
          linkLabel: 'Upstream PayayaKamo/namoridane',
          linkHref: SITE_CONFIG.upstreamRepository,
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
          title: '有志による派生・補完サイト',
          body: 'PayayaKamo/namoridane をもとに、有志が運営する非営利のアーカイブです。上流の更新を毎日取り込み、テーマ別の読みもの、登場人物の紹介、作品の出典、翻訳を整備しています。',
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
        badge: '非营利同好二次整理站',
        title: '本站项目定位',
        body: '本站由同好基于 PayayaKamo/namoridane 维护，每日同步上游作品与数据，另行整理主题故事线、角色资料、画作来源和译文，供大家非营利浏览与学习。',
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
  upstreamLabel: string
  suffix: string
} {
  if (locale === 'en') {
    return {
      prefix: 'The illustrated diary is by ',
      namoriLabel: 'Namori (@namoridane)',
      middle: ' and comes from the artist’s public Instagram posts. This archive syncs daily with ',
      upstreamLabel: 'PayayaKamo/namoridane',
      suffix: ' and maintains its own reading lists, character profiles and translations.',
    }
  }
  if (locale === 'ja') {
    return {
      prefix: '絵日記は',
      namoriLabel: 'なもり先生（@namoridane）',
      middle: 'がInstagramで公開した作品です。上流リポジトリ ',
      upstreamLabel: 'PayayaKamo/namoridane',
      suffix: ' の更新を毎日取り込み、テーマ別の読みもの、登場人物の紹介、翻訳を整備しています。',
    }
  }
  return {
    prefix: '绘日记插画由 ',
    namoriLabel: 'Namori（@namoridane）',
    middle: ' 在 Instagram 公开发布。本站每日同步上游项目 ',
    upstreamLabel: 'PayayaKamo/namoridane',
    suffix: '，并另行整理主题故事线、角色资料与译文。',
  }
}
