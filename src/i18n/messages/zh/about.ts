// AboutView 文案
export const about = {
  eyebrow: '站点信息',
  title: '关于本站',
  lead: '水母绘日记（Namori Diary）收录 Namori（なもり）在 Instagram 发布的《摇曳百合》绘日记。你可以按日期、角色或标签找图，也可以循着故事线重读这些日常。',
  updates: {
    title: '本站更新',
    reading: {
      title: '界面与阅读',
      body: '更新了桌面和手机布局，提供浅色与深色主题。两季共 1,037 篇绘日记可逐日翻阅，另有 12 条主题故事线供连续阅读。',
    },
    translations: {
      title: '中文、日语与英语',
      body: '绘日记保留日文原文，提供中文和英文译文，并按所选语言显示场景说明与双关注释。故事线、人物资料和画作简介也已补齐三种语言。',
    },
    relations: {
      title: '角色图鉴与关系网',
      body: '整理了 20 位角色和 29 段关系。大室三姐妹单列，其他亲友标明各自的家庭关系。关系网可查看角色在绘日记中的共同出场。',
    },
    extras: {
      title: '其他画作与来源',
      body: '可查阅 34 卷漫画的发售日期和 ISBN，也可按主题浏览联动插画与电影宣传图。なもり画业二十周年展「七森中美術部」与她为一迅社二十周年绘制的贺图各有独立条目，均附官方出处。',
    },
  },
  findMe: '维护者与联系方式',
  links: {
    github: { label: 'GitHub 主页', desc: '账号主页与日常更新' },
    repository: { label: '站点仓库', desc: '本站源码与数据管线' },
    xiaohongshu: { label: '小红书 · @PayaYa', desc: '绘日记归档与资源分享' },
    xiaohongshuAlt: { label: '小红书 · @PayayaKamo', desc: '网站开发、科技与绘画' },
    wechat: {
      label: '微信公众号 · @PayapayaYa',
      desc: '更新提醒与幕后记录',
      hint: '悬浮或点击查看二维码',
      qrAlt: 'PayapayaYa 微信公众号二维码',
    },
  },
  site: {
    title: '本站信息',
    version: '版本号',
    buildTime: '构建时间',
    works: '收录作品',
    years: '覆盖年份',
    characters: '角色',
    tags: '标签',
    note: '数据来自 Instagram 公开帖文，仅供浏览、学习与临摹参考。',
  },
}

export type AboutMessages = typeof about
