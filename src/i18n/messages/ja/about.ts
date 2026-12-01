import type { AboutMessages } from '../zh/about'

export const about: AboutMessages = {
  eyebrow: 'サイト案内',
  title: 'このサイトについて',
  lead: 'Namori Diary は、なもりがInstagramで公開した『ゆるゆり』の絵日記をまとめたアーカイブです。日付・登場人物・タグから絵を探し、テーマごとに読み返せます。',
  updates: {
    title: 'サイトの更新内容',
    reading: {
      title: '画面と読み方',
      body: 'パソコンとスマートフォン向けの画面を見直し、ライトとダークのテーマを用意しました。2期分の絵日記1,037日分を日付順に読めるほか、12のテーマ別ストーリーも楽しめます。',
    },
    translations: {
      title: '中国語・日本語・英語',
      body: '絵日記は日本語の原文と中国語・英語の訳文を掲載しています。場面の補足や言葉遊びの注釈、テーマ別ストーリー、人物紹介、イラストの解説も3言語で読めます。',
    },
    relations: {
      title: '登場人物と相関図',
      body: '20人の登場人物と29の関係を整理しました。大室三姉妹には専用の区画を設け、ほかの家族や親しい人たちもそれぞれの関係を明記しています。絵日記で一緒に登場した作品も確認できます。',
    },
    extras: {
      title: 'イラストと出典',
      body: '単行本34冊の発売日とISBNのほか、コラボイラストや映画の宣伝ビジュアルをテーマ別に探せます。なもり画業20周年記念作品展「七森中美術部」と、一迅社20周年に寄せたなもりのお祝いイラストを、それぞれ公式の出典とともに紹介しています。',
    },
  },
  findMe: '運営者・お問い合わせ',
  links: {
    github: { label: 'GitHub プロフィール', desc: 'アカウントと日々の更新' },
    repository: { label: 'サイトのリポジトリ', desc: 'このサイトのソースとデータ処理' },
    xiaohongshu: { label: '小红书 · @PayaYa', desc: '絵日記のアーカイブと素材共有' },
    xiaohongshuAlt: { label: '小红书 · @PayayaKamo', desc: 'Web 制作・テック・イラスト' },
    wechat: {
      label: 'WeChat 公式アカウント · @PayapayaYa',
      desc: '更新のお知らせと制作の裏側',
      hint: 'ホバーまたはクリックで QR コードを表示',
      qrAlt: 'PayapayaYa の WeChat 公式アカウント QR コード',
    },
  },
  site: {
    title: 'サイト情報',
    version: 'バージョン',
    buildTime: 'ビルド日時',
    works: '収録作品',
    years: '収録年',
    characters: 'キャラクター',
    tags: 'タグ',
    note: 'データは Instagram の公開投稿に基づくもので、閲覧・学習・模写の参考用です。',
  },
}
