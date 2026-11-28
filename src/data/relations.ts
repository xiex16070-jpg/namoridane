/**
 * 《摇曳百合》《大室家》全 20 位预置角色阵营与人物关系网定义。
 * 独立数据模块，确保每日自动同步上游时不受覆盖。
 *
 * 年级与班级：东京电视台角色资料，以及绘日记中的校内广播、运动服与水桶标记。
 * https://www.tv-tokyo.co.jp/anime/yuruyuri2/sp/chara/index.html
 * https://www.instagram.com/p/Ck0cFofvMob/ （京子）
 * https://www.instagram.com/p/CT4azY_FKR8/ （绫乃）
 * https://www.instagram.com/p/ChHWMjoP2Ec/ （灯里）
 * 姐妹与朋友的互动取自作者绘日记：
 * https://www.instagram.com/p/CQD-qnqtqQI/ （千夏与友子）
 * https://www.instagram.com/p/CRl2v3pNdaw/ （友子与茜）
 * 七森中的四位教师见漫画官方编辑部介绍，任课科目见同日的资料整理。
 * https://x.com/yryr_yhc/status/1287409527432736769
 * https://note.com/nskkmr/n/nad59b1b99845
 */

export type FactionId = 'gorakubu' | 'council' | 'family' | 'teachers'

export type RelationKind = 'bond' | 'family' | 'club' | 'school'

export interface FactionDef {
  id: FactionId
  name: { zh: string; en: string; ja: string }
  subtitle: { zh: string; en: string; ja: string }
  color: string
  softBg: string
  zone: { x: number; y: number; w: number; h: number }
}

export interface RelationNodePos {
  id: string
  faction: FactionId
  /** 1060×680 SVG 画布上的精选布局坐标（零重叠） */
  x: number
  y: number
  shortRole: string
}

export interface CharacterRelation {
  id: string
  from: string
  to: string
  kind: RelationKind
  directed?: boolean
  label: string
  detail: string
  curve?: number
}

export const FACTIONS: FactionDef[] = [
  {
    id: 'gorakubu',
    name: { zh: '七森中 · 娱乐部', en: 'Amusement Club', ja: '七森中・ごらく部' },
    subtitle: { zh: '占用旧茶道部教室的快乐四人组', en: 'The four girls of the former Tea Club room', ja: '旧茶道部室で気ままに過ごす4人組' },
    color: '#c96c82',
    softBg: 'rgba(201, 108, 130, 0.08)',
    zone: { x: 28, y: 30, w: 468, h: 295 },
  },
  {
    id: 'council',
    name: { zh: '七森中 · 学生会', en: 'Student Council', ja: '七森中・生徒会' },
    subtitle: { zh: '与娱乐部斗智斗勇又默契满满', en: 'Rivals & close friends of the Amusement Club', ja: 'ごらく部と賑やかに関わる生徒会メンバー' },
    color: '#6d78b8',
    softBg: 'rgba(109, 120, 184, 0.08)',
    zone: { x: 540, y: 30, w: 492, h: 295 },
  },
  {
    id: 'family',
    name: { zh: '大室家与家人妹妹们', en: 'Oomuro-ke & Family', ja: '大室家・姉妹と家族' },
    subtitle: { zh: '姐妹与亲戚们的日常', en: 'Sisters, twins, and family bonds', ja: '賑やかで温かい姉妹・親戚たち' },
    color: '#6f9978',
    softBg: 'rgba(111, 153, 120, 0.085)',
    zone: { x: 28, y: 356, w: 632, h: 296 },
  },
  {
    id: 'teachers',
    name: { zh: '七森中 · 教师组', en: 'Nanamori Faculty', ja: '七森中・先生グループ' },
    subtitle: { zh: '理科、美术、家政与体育老师', en: 'Science, art, home economics, and PE teachers', ja: '理科・美術・家庭科・体育の先生方' },
    color: '#c29248',
    softBg: 'rgba(194, 146, 72, 0.085)',
    zone: { x: 688, y: 356, w: 344, h: 296 },
  },
]

export const RELATION_NODES: RelationNodePos[] = [
  // 娱乐部
  { id: 'char_akaza_akari', faction: 'gorakubu', x: 118, y: 235, shortRole: '1年级 · 主角' },
  { id: 'char_yoshikawa_chinatsu', faction: 'gorakubu', x: 262, y: 256, shortRole: '1年级 · 后辈' },
  { id: 'char_funami_yui', faction: 'gorakubu', x: 215, y: 120, shortRole: '2年级 · 吐槽役' },
  { id: 'char_toshinou_kyouko', faction: 'gorakubu', x: 410, y: 132, shortRole: '2年级 · 活力核心' },

  // 学生会
  { id: 'char_sugiura_ayano', faction: 'council', x: 625, y: 126, shortRole: '2年级 · 副会长' },
  { id: 'char_ikeda_chitose', faction: 'council', x: 785, y: 112, shortRole: '2年级 · 妄想大师' },
  { id: 'char_matsumoto_rise', faction: 'council', x: 942, y: 158, shortRole: '3年级 · 学生会长' },
  { id: 'char_oomuro_sakurako', faction: 'council', x: 642, y: 256, shortRole: '1年级 · 副会长候补' },
  { id: 'char_furutani_himawari', faction: 'council', x: 822, y: 256, shortRole: '1年级 · 副会长候补' },

  // 家人与大室家
  { id: 'char_akaza_akane', faction: 'family', x: 100, y: 465, shortRole: '灯里的姐姐' },
  { id: 'char_funami_mari', faction: 'family', x: 210, y: 562, shortRole: '结衣的小亲戚' },
  { id: 'char_yoshikawa_tomoko', faction: 'family', x: 300, y: 455, shortRole: '千夏的姐姐' },
  { id: 'char_ikeda_chizuru', faction: 'family', x: 408, y: 572, shortRole: '千岁的双胞胎妹妹' },
  { id: 'char_oomuro_nadeshiko', faction: 'family', x: 494, y: 446, shortRole: '大室家长女' },
  { id: 'char_oomuro_hanako', faction: 'family', x: 586, y: 560, shortRole: '大室家三女' },
  { id: 'char_furutani_kaede', faction: 'family', x: 616, y: 444, shortRole: '向日葵的妹妹' },

  // 教师组
  { id: 'char_nishigaki_nana', faction: 'teachers', x: 856, y: 438, shortRole: '理科老师' },
  { id: 'char_toushi_hoko', faction: 'teachers', x: 758, y: 552, shortRole: '美术老师' },
  { id: 'char_kitamiya_hatsumi', faction: 'teachers', x: 890, y: 582, shortRole: '家庭科老师' },
  { id: 'char_minamino_tsubasa', faction: 'teachers', x: 974, y: 492, shortRole: '体育课老师' },
]

export const RELATION_KIND_META: Record<
  RelationKind,
  { label: { zh: string; en: string; ja: string }; color: string }
> = {
  bond: {
    label: { zh: '挚友 / 羁绊', en: 'Bonds & Pairs', ja: '絆・仲良し' },
    color: '#d46380',
  },
  family: {
    label: { zh: '姐妹 / 亲属', en: 'Family & Sisters', ja: '姉妹・家族' },
    color: '#5d996c',
  },
  club: {
    label: { zh: '社团 / 学生会', en: 'Clubs & Council', ja: '部活・生徒会' },
    color: '#6b77c2',
  },
  school: {
    label: { zh: '同班 / 师生', en: 'Class & Faculty', ja: 'クラス・先生' },
    color: '#c78c3e',
  },
}

export const CHARACTER_RELATIONS: CharacterRelation[] = [
  // 核心羁绊与官配
  {
    id: 'rel_kyouko_ayano',
    from: 'char_toshinou_kyouko',
    to: 'char_sugiura_ayano',
    kind: 'bond',
    label: '欢喜劲敌 · 傲娇憧憬',
    detail: '绫乃嘴上总喊着「岁纳京子！」追着管教，其实对京子怀有满满的好感；京子则喜欢捉弄并送她最爱的布丁。',
    curve: -26,
  },
  {
    id: 'rel_sakurako_himawari',
    from: 'char_oomuro_sakurako',
    to: 'char_furutani_himawari',
    kind: 'bond',
    label: '青梅竹马 · 欢喜冤家',
    detail: '从小一起长大的邻居兼同班同学，日常斗嘴拌嘴不停，却在关键时刻比谁都在意彼此，是人气极高的「樱向」组合。',
    curve: 24,
  },
  {
    id: 'rel_kyouko_yui',
    from: 'char_toshinou_kyouko',
    to: 'char_funami_yui',
    kind: 'bond',
    label: '青梅竹马 · 装傻与吐槽',
    detail: '从幼儿园起就黏在一起的竹马，京子总爱往结衣家跑，结衣嘴上无奈却总是细心照顾着她。',
    curve: -22,
  },
  {
    id: 'rel_chinatsu_yui',
    from: 'char_yoshikawa_chinatsu',
    to: 'char_funami_yui',
    kind: 'bond',
    directed: true,
    label: '热烈憧憬',
    detail: '千夏对温柔帅气的结衣前辈一见倾心，常常制造两人独处机会，是娱乐部最直球的小粉丝。',
    curve: -20,
  },
  {
    id: 'rel_ayano_chitose',
    from: 'char_sugiura_ayano',
    to: 'char_ikeda_chitose',
    kind: 'bond',
    label: '挚友 · 贴心搭档',
    detail: '绫乃和千岁都是学生会的二年级成员。千岁很在意绫乃对京子的心意，时常找机会撮合两人。',
    curve: -20,
  },
  {
    id: 'rel_akari_chinatsu',
    from: 'char_akaza_akari',
    to: 'char_yoshikawa_chinatsu',
    kind: 'bond',
    label: '一年级挚友',
    detail: '同班同学兼娱乐部一年级搭档，经常一起放学、练习接吻（被坑）与分享少女心事。',
    curve: 20,
  },
  {
    id: 'rel_akari_yui',
    from: 'char_akaza_akari',
    to: 'char_funami_yui',
    kind: 'bond',
    label: '青梅竹马 · 温柔前后辈',
    detail: '与京子同样是自幼相识的青梅竹马，结衣总是会在灯里存在感稀薄时温柔地接住她的话。',
    curve: -16,
  },
  {
    id: 'rel_rise_nana',
    from: 'char_matsumoto_rise',
    to: 'char_nishigaki_nana',
    kind: 'bond',
    label: '灵魂「爆友」',
    detail: '奈奈老师热衷容易爆炸的科学实验，而寡言的学生会长理世总是淡定配合，奈奈也是全校唯一能轻松听懂理世轻声细语的人。',
    curve: 28,
  },
  {
    id: 'rel_nana_hoko',
    from: 'char_nishigaki_nana',
    to: 'char_toushi_hoko',
    kind: 'bond',
    label: '高中同窗挚友',
    detail: '学生时代就交好的老同学，同在七森中任教；志帆子老师一直很想以奈奈为模特作画。',
    curve: -18,
  },
  {
    id: 'rel_kyouko_chinatsu',
    from: 'char_toshinou_kyouko',
    to: 'char_yoshikawa_chinatsu',
    kind: 'bond',
    directed: true,
    label: '酷似小魔女米拉库露',
    detail: '京子因千夏长得极像自己最爱的动画角色「米拉库露」而屡屡热情示好，却常常被千夏嫌弃躲开。',
    curve: 24,
  },
  {
    id: 'rel_chitose_kyouko',
    from: 'char_ikeda_chitose',
    to: 'char_toshinou_kyouko',
    kind: 'bond',
    directed: true,
    label: '京绫 CP 妄想源泉',
    detail: '千岁只要摘下眼镜就会立刻开启京子×绫乃的纯爱妄想模式，嘴角带笑并迅速喷出鼻血。',
    curve: -42,
  },

  // 姐妹与亲属关系
  {
    id: 'rel_akane_akari',
    from: 'char_akaza_akane',
    to: 'char_akaza_akari',
    kind: 'family',
    directed: true,
    label: '姐姐 · 超级妹控',
    detail: '表面是温柔体贴的完美姐姐，私下却收集了满屋灯里周边，对妹妹抱有深沉（且略带危险）的爱。',
    curve: -18,
  },
  {
    id: 'rel_tomoko_chinatsu',
    from: 'char_yoshikawa_tomoko',
    to: 'char_yoshikawa_chinatsu',
    kind: 'family',
    label: '亲姐妹',
    detail: '友子是千夏的姐姐。在绘日记里，千夏看见绣球花，兴奋地指给同行的姐姐看。',
    curve: -14,
  },
  {
    id: 'rel_tomoko_akane',
    from: 'char_yoshikawa_tomoko',
    to: 'char_akaza_akane',
    kind: 'bond',
    label: '好友',
    detail: '友子和茜是好友。绘日记里，两人一起吃饭，友子注意到茜喜欢给煎蛋撒盐。',
    curve: 24,
  },
  {
    id: 'rel_yui_mari',
    from: 'char_funami_yui',
    to: 'char_funami_mari',
    kind: 'family',
    label: '亲属',
    detail: '真理是结衣家的小亲戚，来做客时，结衣会照顾她。',
    curve: -48,
  },
  {
    id: 'rel_chitose_chizuru',
    from: 'char_ikeda_chitose',
    to: 'char_ikeda_chizuru',
    kind: 'family',
    label: '双胞胎姐妹',
    detail: '千鹤是千岁的双胞胎妹妹。看到姐姐和绫乃在一起，她就容易陷入自己的想象，忍不住流口水。',
    curve: 46,
  },
  {
    id: 'rel_nadeshiko_sakurako',
    from: 'char_oomuro_nadeshiko',
    to: 'char_oomuro_sakurako',
    kind: 'family',
    label: '大室家 · 长女与次女',
    detail: '酷酷的姐姐抚子嘴上常吐槽笨蛋妹妹樱子，私下却很照顾这个吵闹的次女。',
    curve: -24,
  },
  {
    id: 'rel_sakurako_hanako',
    from: 'char_oomuro_sakurako',
    to: 'char_oomuro_hanako',
    kind: 'family',
    label: '大室家 · 次女与三女',
    detail: '樱子虽是姐姐却常常被成熟冷静的小学生妹妹花子反过来照顾和管教。',
    curve: 18,
  },
  {
    id: 'rel_nadeshiko_hanako',
    from: 'char_oomuro_nadeshiko',
    to: 'char_oomuro_hanako',
    kind: 'family',
    label: '大室家 · 靠谱姐妹',
    detail: '大室家里最稳重的两位，经常一起在客厅淡定旁观樱子闹出各种笑话。',
    curve: 22,
  },
  {
    id: 'rel_himawari_kaede',
    from: 'char_furutani_himawari',
    to: 'char_furutani_kaede',
    kind: 'family',
    label: '古谷家姐妹',
    detail: '枫是向日葵的妹妹，天真软萌，经常和姐姐一起与隔壁的大室三姐妹玩耍。',
    curve: 24,
  },
  {
    id: 'rel_hanako_kaede',
    from: 'char_oomuro_hanako',
    to: 'char_furutani_kaede',
    kind: 'bond',
    label: '邻家小伙伴',
    detail: '大室家与古谷家是邻居，花子与枫也像两位姐姐一样常来往玩耍。',
    curve: 22,
  },

  // 社团与学生会
  {
    id: 'rel_akari_kyouko',
    from: 'char_akaza_akari',
    to: 'char_toshinou_kyouko',
    kind: 'club',
    label: '娱乐部 · 幼驯染',
    detail: '三人组幼驯染，京子常常突发奇想把灯里拉进各种奇怪的娱乐部企划。',
    curve: -16,
  },
  {
    id: 'rel_ayano_rise',
    from: 'char_sugiura_ayano',
    to: 'char_matsumoto_rise',
    kind: 'club',
    label: '学生会正副会长',
    detail: '学生会日常事务主要由认真的副会长绫乃统筹，寡言的会长理世在背后静静守望。',
    curve: -32,
  },
  {
    id: 'rel_ayano_sakurako',
    from: 'char_sugiura_ayano',
    to: 'char_oomuro_sakurako',
    kind: 'club',
    label: '学生会前后辈',
    detail: '樱子立志成为下届副会长，常和向日葵在学生会里帮忙（顺便制造热闹）。',
    curve: -16,
  },
  {
    id: 'rel_ayano_himawari',
    from: 'char_sugiura_ayano',
    to: 'char_furutani_himawari',
    kind: 'club',
    label: '学生会得力后辈',
    detail: '向日葵端庄认真、擅长料理与文书，是绫乃十分信赖的一年级学生会后辈。',
    curve: 22,
  },

  // 同班与教师组
  {
    id: 'rel_akari_sakurako',
    from: 'char_akaza_akari',
    to: 'char_oomuro_sakurako',
    kind: 'school',
    label: '一年级同学',
    detail: '灯里和樱子都是七森中的一年级生，常和同年级的千夏、向日葵一起度过课间时光。',
    curve: 24,
  },
  {
    id: 'rel_nana_hatsumi',
    from: 'char_nishigaki_nana',
    to: 'char_kitamiya_hatsumi',
    kind: 'school',
    label: '教职工同事',
    detail: '奈奈在七森中教理科，初美教家政，两人是同事。',
    curve: -14,
  },
  {
    id: 'rel_nana_tsubasa',
    from: 'char_nishigaki_nana',
    to: 'char_minamino_tsubasa',
    kind: 'school',
    label: '教师组伙伴',
    detail: '奈奈负责理科，翼负责体育，两人同在七森中任教。',
    curve: 16,
  },
  {
    id: 'rel_hoko_hatsumi',
    from: 'char_toushi_hoko',
    to: 'char_kitamiya_hatsumi',
    kind: 'school',
    label: '七森中教师同僚',
    detail: '美术老师志帆子与家庭科老师初美，共同组成温馨轻松的七森中大人组。',
    curve: 18,
  },
]
