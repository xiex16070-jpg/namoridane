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

import type { Locale } from '../i18n/core'

export type FactionId = 'gorakubu' | 'council' | 'omuro' | 'family' | 'teachers'
export type RelationKind = 'bond' | 'family' | 'club' | 'school'
type Localized = Record<Locale, string>
interface Zone { x: number; y: number; w: number; h: number }

export interface FactionDef {
  id: FactionId
  name: Localized
  color: string
  softBg: string
  zone: Zone
}

export interface RelationNodePos {
  id: string
  faction: FactionId
  otherFaction?: FactionId
  household?: Localized
  x: number
  y: number
}

export interface CharacterRelation {
  id: string
  from: string
  to: string
  kind: RelationKind
  directed?: boolean
  label: Localized
  detail: Localized
  curve?: number
}

export const FACTIONS: FactionDef[] = [
  {
    id: 'gorakubu', name: { zh: "七森中 · 娱乐部", ja: "七森中・ごらく部", en: "Amusement Club" },
    color: '#a44763', softBg: 'rgba(201,108,130,.08)',
    zone: { x: 20, y: 20, w: 495, h: 212 },
  },
  {
    id: 'council', name: { zh: "七森中 · 学生会", ja: "七森中・生徒会", en: "Student Council" },
    color: '#535f9e', softBg: 'rgba(109,120,184,.08)',
    zone: { x: 539, y: 20, w: 501, h: 212 },
  },
  {
    id: 'omuro', name: { zh: "大室家三姐妹", ja: "大室家の三姉妹", en: "The Omuro sisters" },
    color: '#94601d', softBg: 'rgba(205,152,66,.09)',
    zone: { x: 652, y: 255, w: 388, h: 210 },
  },
  {
    id: 'family', name: { zh: "各家亲友", ja: "それぞれの家族と友人", en: "Family and friends" },
    color: '#49795a', softBg: 'rgba(111,153,120,.09)',
    zone: { x: 20, y: 255, w: 607, h: 210 },
  },
  {
    id: 'teachers', name: { zh: "七森中 · 教师", ja: "七森中・教員", en: "Nanamori faculty" },
    color: '#406f85', softBg: 'rgba(88,144,169,.08)',
    zone: { x: 20, y: 487, w: 1020, h: 170 },
  },
]

export const RELATION_NODES: RelationNodePos[] = [
  { id: 'char_akaza_akari', faction: 'gorakubu', x: 91, y: 151 },
  { id: 'char_funami_yui', faction: 'gorakubu', x: 213, y: 99 },
  { id: 'char_yoshikawa_chinatsu', faction: 'gorakubu', x: 330, y: 157 },
  { id: 'char_toshinou_kyouko', faction: 'gorakubu', x: 449, y: 96 },
  { id: 'char_sugiura_ayano', faction: 'council', x: 605, y: 100 },
  { id: 'char_ikeda_chitose', faction: 'council', x: 727, y: 159 },
  { id: 'char_matsumoto_rise', faction: 'council', x: 846, y: 99 },
  { id: 'char_furutani_himawari', faction: 'council', x: 974, y: 160 },
  { id: 'char_oomuro_nadeshiko', faction: 'omuro', x: 714, y: 379 },
  { id: 'char_oomuro_sakurako', faction: 'omuro', otherFaction: 'council', x: 846, y: 325 },
  { id: 'char_oomuro_hanako', faction: 'omuro', x: 971, y: 380 },
  { id: 'char_akaza_akane', faction: 'family', household: { zh: '赤座家', ja: '赤座家', en: 'Akaza family' }, x: 83, y: 341 },
  { id: 'char_yoshikawa_tomoko', faction: 'family', household: { zh: '吉川家', ja: '吉川家', en: 'Yoshikawa family' }, x: 204, y: 397 },
  { id: 'char_funami_mari', faction: 'family', household: { zh: '船见家', ja: '船見家', en: 'Funami family' }, x: 324, y: 335 },
  { id: 'char_ikeda_chizuru', faction: 'family', household: { zh: '池田家', ja: '池田家', en: 'Ikeda family' }, x: 446, y: 397 },
  { id: 'char_furutani_kaede', faction: 'family', household: { zh: '古谷家', ja: '古谷家', en: 'Furutani family' }, x: 567, y: 340 },
  { id: 'char_toushi_hoko', faction: 'teachers', x: 176, y: 573 },
  { id: 'char_kitamiya_hatsumi', faction: 'teachers', x: 408, y: 598 },
  { id: 'char_nishigaki_nana', faction: 'teachers', x: 668, y: 563 },
  { id: 'char_minamino_tsubasa', faction: 'teachers', x: 898, y: 597 },
]

export function belongsToGroup(node: RelationNodePos | undefined, group: FactionId) {
  return node?.faction === group || node?.otherFaction === group
}

// On narrow screens each group gets its own row. The same single node represents
// Sakurako in both layouts, so council and family links always meet at her portrait.
export function relationLayout(compact: boolean) {
  if (!compact) return { width: 1060, height: 680, groups: FACTIONS, nodes: RELATION_NODES }
  const groups = FACTIONS.map((group, index) => ({
    ...group, zone: { x: 8, y: 8 + index * 145, w: 424, h: 135 },
  }))
  const nodes = groups.flatMap((group) => {
    const members = RELATION_NODES.filter((node) => node.faction === group.id)
    return members.map((node, index) => ({
      ...node,
      x: group.zone.x + ((index + 0.5) * group.zone.w) / members.length,
      y: group.zone.y + 65 + (index % 2) * 5,
    }))
  })
  return { width: 440, height: 730, groups, nodes }
}

export const RELATION_KIND_META: Record<
  RelationKind,
  { label: { zh: string; en: string; ja: string }; color: string }
> = {
  bond: {
    label: { zh: '挚友 / 羁绊', en: 'Friendships & crushes', ja: '友情・憧れ' },
    color: '#a53c5a',
  },
  family: {
    label: { zh: '姐妹 / 亲属', en: 'Family', ja: '姉妹・家族' },
    color: '#467751',
  },
  club: {
    label: { zh: '社团 / 学生会', en: 'Clubs & Council', ja: '部活・生徒会' },
    color: '#5462a8',
  },
  school: {
    label: { zh: '学校 / 同事', en: 'School & colleagues', ja: '学校・同僚' },
    color: '#8c6427',
  },
}

export const CHARACTER_RELATIONS: CharacterRelation[] = [
  // 同学与朋友
  {
    id: 'rel_kyouko_ayano',
    from: 'char_toshinou_kyouko',
    to: 'char_sugiura_ayano',
    kind: 'bond',
    label: { zh: "欢喜劲敌 · 傲娇憧憬", ja: "素直になれないライバル", en: "A soft spot for a rival" },
    detail: { zh: "绫乃嘴上总喊着「岁纳京子！」追着管教，其实对京子怀有满满的好感；京子则喜欢捉弄并送她最爱的布丁。", ja: "綾乃は京子に注意したり勝負を挑んだりするものの、本当は彼女のことが気になっている。", en: "Ayano is quick to challenge Kyoko or call her to order, but finds it harder to admit how much she likes her." },
    curve: -26,
  },
  {
    id: 'rel_sakurako_himawari',
    from: 'char_oomuro_sakurako',
    to: 'char_furutani_himawari',
    kind: 'bond',
    label: { zh: "青梅竹马 · 欢喜冤家", ja: "幼なじみのライバル", en: "Childhood rivals" },
    detail: { zh: "从小一起长大的邻居兼同班同学，日常斗嘴拌嘴不停，却在关键时刻比谁都在意彼此，是人气极高的「樱向」组合。", ja: "隣同士で育った同級生。顔を合わせると口げんかをするけれど、お互いをよく知っている。", en: "These classmates grew up next door to each other. They bicker constantly but know each other inside out." },
    curve: 24,
  },
  {
    id: 'rel_kyouko_yui',
    from: 'char_toshinou_kyouko',
    to: 'char_funami_yui',
    kind: 'bond',
    label: { zh: "青梅竹马 · 装傻与吐槽", ja: "幼なじみの掛け合い", en: "A lifelong double act" },
    detail: { zh: "从幼儿园起就黏在一起的竹马，京子总爱往结衣家跑，结衣嘴上无奈却总是细心照顾着她。", ja: "幼い頃から一緒の二人。京子はよく結衣の家に遊びに行き、結衣はツッコミを入れながら面倒を見る。", en: "Friends since childhood, the two often spend time at Yui’s place. Kyoko provides the antics and Yui the deadpan replies." },
    curve: -22,
  },
  {
    id: 'rel_chinatsu_yui',
    from: 'char_yoshikawa_chinatsu',
    to: 'char_funami_yui',
    kind: 'bond',
    directed: true,
    label: { zh: "热烈憧憬", ja: "憧れの先輩", en: "A crush on her senior" },
    detail: { zh: "千夏对温柔帅气的结衣前辈一见倾心，常常制造两人独处机会，是娱乐部最直球的小粉丝。", ja: "ちなつは優しくて格好いい結衣先輩が大好きで、二人きりで過ごす機会をいつも探している。", en: "Chinatsu adores the kind, cool Yui and is always looking for a chance to spend time alone with her." },
    curve: -20,
  },
  {
    id: 'rel_ayano_chitose',
    from: 'char_sugiura_ayano',
    to: 'char_ikeda_chitose',
    kind: 'bond',
    label: { zh: "挚友 · 贴心搭档", ja: "生徒会の親友", en: "Friends on the council" },
    detail: { zh: "绫乃和千岁都是学生会的二年级成员。千岁很在意绫乃对京子的心意，时常找机会撮合两人。", ja: "二人は生徒会の2年生。千歳は綾乃の気持ちを察して、京子との仲を取り持とうとする。", en: "Both are second-year council members. Chitose sees how Ayano feels about Kyoko and tries to bring them together." },
    curve: -20,
  },
  {
    id: 'rel_akari_chinatsu',
    from: 'char_akaza_akari',
    to: 'char_yoshikawa_chinatsu',
    kind: 'bond',
    label: { zh: "一年级挚友", ja: "1年生の仲良し", en: "First-year friends" },
    detail: { zh: "同班同学兼娱乐部一年级搭档，经常一起放学、练习接吻（被坑）与分享少女心事。", ja: "同じクラスでごらく部にも一緒に通う。ちなつはあかりに恋の相談やキスの練習を持ちかけることも。", en: "Classmates and fellow club members, they walk home together. Chinatsu has even enlisted Akari to help her practice kissing." },
    curve: 20,
  },
  {
    id: 'rel_akari_yui',
    from: 'char_akaza_akari',
    to: 'char_funami_yui',
    kind: 'bond',
    label: { zh: "青梅竹马 · 温柔前后辈", ja: "幼なじみの先輩", en: "Childhood friends" },
    detail: { zh: "与京子同样是自幼相识的青梅竹马，结衣总是会在灯里存在感稀薄时温柔地接住她的话。", ja: "あかりは京子、結衣と子どもの頃からの仲。結衣は目立たないあかりにさりげなく気を配る。", en: "Akari grew up with Yui and Kyoko. Quietly attentive, Yui looks out for her younger friend." },
    curve: -16,
  },
  {
    id: 'rel_rise_nana',
    from: 'char_matsumoto_rise',
    to: 'char_nishigaki_nana',
    kind: 'bond',
    label: { zh: "灵魂「爆友」", ja: "実験仲間の「爆友」", en: "Lab partners" },
    detail: { zh: "奈奈老师热衷容易爆炸的科学实验，而寡言的学生会长理世总是淡定配合，奈奈也是全校唯一能轻松听懂理世轻声细语的人。", ja: "りせの小さな声を聞き取れる西垣先生。実験で爆発が起きても、りせはいつものように落ち着いている。", en: "Nana can hear Rise’s quiet voice. Rise takes the science teacher’s experiments, even the explosive ones, in stride." },
    curve: 28,
  },
  {
    id: 'rel_nana_hoko',
    from: 'char_nishigaki_nana',
    to: 'char_toushi_hoko',
    kind: 'bond',
    label: { zh: "高中同窗挚友", ja: "高校時代からの友人", en: "Old school friends" },
    detail: { zh: "学生时代就交好的老同学，同在七森中任教；志帆子老师一直很想以奈奈为模特作画。", ja: "高校時代の同級生で、今は七森中の同僚。志帆子は奈々をモデルに絵を描きたいと思っている。", en: "High-school classmates turned colleagues at Nanamori, Shihoko and Nana go back a long way. Shihoko wants to paint Nana’s portrait." },
    curve: -18,
  },
  {
    id: 'rel_kyouko_chinatsu',
    from: 'char_toshinou_kyouko',
    to: 'char_yoshikawa_chinatsu',
    kind: 'bond',
    directed: true,
    label: { zh: "酷似小魔女米拉库露", ja: "ミラクるんにそっくり", en: "A Mirakurun look-alike" },
    detail: { zh: "京子因千夏长得极像自己最爱的动画角色「米拉库露」而屡屡热情示好，却常常被千夏嫌弃躲开。", ja: "大好きなアニメの主人公ミラクるんにそっくりなちなつに、京子は夢中。ちなつはその勢いにたじたじ。", en: "Kyoko is smitten with Chinatsu because she looks like her favorite anime heroine, Mirakurun. Chinatsu often dodges the attention." },
    curve: 24,
  },
  {
    id: 'rel_chitose_kyouko',
    from: 'char_ikeda_chitose',
    to: 'char_toshinou_kyouko',
    kind: 'bond',
    directed: true,
    label: { zh: "京绫 CP 妄想源泉", ja: "京子と綾乃の妄想", en: "Romantic daydreams" },
    detail: { zh: "千岁只要摘下眼镜就会立刻开启京子×绫乃的纯爱妄想模式，嘴角带笑并迅速喷出鼻血。", ja: "眼鏡を外した千歳は、京子と綾乃の恋を想像して、思わず鼻血を出してしまう。", en: "Chitose takes off her glasses to imagine Kyoko and Ayano together. The thought is often enough to give her a nosebleed." },
    curve: -42,
  },

  // 姐妹与亲属关系
  {
    id: 'rel_akane_akari',
    from: 'char_akaza_akane',
    to: 'char_akaza_akari',
    kind: 'family',
    directed: true,
    label: { zh: "姐姐 · 超级妹控", ja: "赤座家の姉妹", en: "The Akaza sisters" },
    detail: { zh: "表面是温柔体贴的完美姐姐，私下却收集了满屋灯里周边，对妹妹抱有深沉（且略带危险）的爱。", ja: "姉のあかねは妹のあかりを溺愛し、部屋にはあかりの写真やグッズをたくさん集めている。", en: "Akane dotes on her younger sister and keeps a room full of photos and keepsakes of Akari." },
    curve: -18,
  },
  {
    id: 'rel_tomoko_chinatsu',
    from: 'char_yoshikawa_tomoko',
    to: 'char_yoshikawa_chinatsu',
    kind: 'family',
    label: { zh: "亲姐妹", ja: "吉川家の姉妹", en: "The Yoshikawa sisters" },
    detail: { zh: "友子是千夏的姐姐。在绘日记里，千夏看见绣球花，兴奋地指给同行的姐姐看。", ja: "ともこはちなつの姉。絵日記では、一緒に歩く姉にちなつが道端のアジサイを指さして見せる。", en: "Tomoko is Chinatsu’s older sister. One diary drawing catches Chinatsu pointing out hydrangeas as the two walk together." },
    curve: -14,
  },
  {
    id: 'rel_tomoko_akane',
    from: 'char_yoshikawa_tomoko',
    to: 'char_akaza_akane',
    kind: 'bond',
    label: { zh: "好友", ja: "友人同士", en: "Close friends" },
    detail: { zh: "友子和茜是好友。绘日记里，两人一起吃饭，友子注意到茜喜欢给煎蛋撒盐。", ja: "ともことあかねは仲良し。絵日記では一緒に食事をし、ともこがあかねの目玉焼きの味付けに気付く。", en: "Over a meal together in the diary, Tomoko notices that her friend Akane puts salt on her fried eggs." },
    curve: 24,
  },
  {
    id: 'rel_yui_mari',
    from: 'char_funami_yui',
    to: 'char_funami_mari',
    kind: 'family',
    label: { zh: "亲属", ja: "船見家の親戚", en: "Funami relatives" },
    detail: { zh: "真理是结衣家的小亲戚，来做客时，结衣会照顾她。", ja: "まりは結衣の親戚の女の子。遊びに来ると、結衣が面倒を見る。", en: "Mari is a young relative of Yui’s. When she comes to visit, Yui looks after her." },
    curve: -48,
  },
  {
    id: 'rel_chitose_chizuru',
    from: 'char_ikeda_chitose',
    to: 'char_ikeda_chizuru',
    kind: 'family',
    label: { zh: "双胞胎姐妹", ja: "池田家の双子", en: "The Ikeda twins" },
    detail: { zh: "千鹤是千岁的双胞胎妹妹。看到姐姐和绫乃在一起，她就容易陷入自己的想象，忍不住流口水。", ja: "千鶴は千歳の双子の妹。姉と綾乃が一緒にいるところを想像すると、ついよだれが出てしまう。", en: "Chizuru is Chitose’s younger twin. Imagining her sister and Ayano together makes her drool." },
    curve: 46,
  },
  {
    id: 'rel_nadeshiko_sakurako',
    from: 'char_oomuro_nadeshiko',
    to: 'char_oomuro_sakurako',
    kind: 'family',
    label: { zh: "大室家 · 长女与次女", ja: "長女と次女", en: "Eldest and middle sisters" },
    detail: { zh: "酷酷的姐姐抚子嘴上常吐槽笨蛋妹妹樱子，私下却很照顾这个吵闹的次女。", ja: "長女の撫子はにぎやかな妹の櫻子にツッコミを入れつつも、さりげなく面倒を見ている。", en: "Nadeshiko teases her noisy younger sister, Sakurako, but quietly looks after her too." },
    curve: -24,
  },
  {
    id: 'rel_sakurako_hanako',
    from: 'char_oomuro_sakurako',
    to: 'char_oomuro_hanako',
    kind: 'family',
    label: { zh: "大室家 · 次女与三女", ja: "次女と三女", en: "Middle and youngest sisters" },
    detail: { zh: "樱子虽是姐姐却常常被成熟冷静的小学生妹妹花子反过来照顾和管教。", ja: "櫻子は花子の姉だが、しっかり者の小学生・花子が逆に櫻子の世話を焼くことも多い。", en: "Although Sakurako is older, the sensible elementary-schooler Hanako often ends up taking care of her." },
    curve: 18,
  },
  {
    id: 'rel_nadeshiko_hanako',
    from: 'char_oomuro_nadeshiko',
    to: 'char_oomuro_hanako',
    kind: 'family',
    label: { zh: "大室家 · 靠谱姐妹", ja: "長女と三女", en: "Eldest and youngest sisters" },
    detail: { zh: "大室家里最稳重的两位，经常一起在客厅淡定旁观樱子闹出各种笑话。", ja: "大室家の長女と末っ子。落ち着いた二人は櫻子の騒ぎを一緒に見守ることもある。", en: "The oldest and youngest Omuro sisters share a calm streak. They sometimes watch Sakurako’s antics together." },
    curve: 22,
  },
  {
    id: 'rel_himawari_kaede',
    from: 'char_furutani_himawari',
    to: 'char_furutani_kaede',
    kind: 'family',
    label: { zh: "古谷家姐妹", ja: "古谷家の姉妹", en: "The Furutani sisters" },
    detail: { zh: "枫是向日葵的妹妹，天真软萌，经常和姐姐一起与隔壁的大室三姐妹玩耍。", ja: "楓は向日葵の妹。一緒に、お隣の大室家の姉妹と遊ぶこともある。", en: "Kaede is Himawari’s little sister. They spend time with the Omuro sisters who live next door." },
    curve: 24,
  },
  {
    id: 'rel_hanako_kaede',
    from: 'char_oomuro_hanako',
    to: 'char_furutani_kaede',
    kind: 'bond',
    label: { zh: "邻家小伙伴", ja: "お隣同士の友達", en: "Neighborhood friends" },
    detail: { zh: "大室家与古谷家是邻居，花子与枫也像两位姐姐一样常来往玩耍。", ja: "大室家と古谷家は隣同士。花子と楓も、それぞれの姉たちと同じように行き来して遊ぶ。", en: "The Omuro and Furutani households are neighbors. Like their older sisters, Hanako and Kaede visit and play together." },
    curve: 22,
  },

  // 社团与学生会
  {
    id: 'rel_akari_kyouko',
    from: 'char_akaza_akari',
    to: 'char_toshinou_kyouko',
    kind: 'club',
    label: { zh: "娱乐部 · 幼驯染", ja: "幼なじみとごらく部", en: "Childhood friends in the club" },
    detail: { zh: "三人组幼驯染，京子常常突发奇想把灯里拉进各种奇怪的娱乐部企划。", ja: "あかりと京子は結衣を交えた幼なじみ。ごらく部では京子の思いつきにあかりもよく巻き込まれる。", en: "Akari, Kyoko and Yui grew up together. At the Amusement Club, Akari regularly gets swept up in Kyoko’s schemes." },
    curve: -16,
  },
  {
    id: 'rel_ayano_rise',
    from: 'char_sugiura_ayano',
    to: 'char_matsumoto_rise',
    kind: 'club',
    label: { zh: "学生会正副会长", ja: "会長と副会長", en: "President and vice president" },
    detail: { zh: "学生会日常事务主要由认真的副会长绫乃统筹，寡言的会长理世在背后静静守望。", ja: "生徒会長は口数の少ないりせ。真面目な副会長の綾乃が日々の生徒会の仕事を支えている。", en: "Quiet Rise presides over the student council. Ayano, its diligent vice president, helps keep the daily work on track." },
    curve: -32,
  },
  {
    id: 'rel_ayano_sakurako',
    from: 'char_sugiura_ayano',
    to: 'char_oomuro_sakurako',
    kind: 'club',
    label: { zh: "学生会前后辈", ja: "生徒会の先輩と後輩", en: "Council mentor and junior" },
    detail: { zh: "樱子立志成为下届副会长，常和向日葵在学生会里帮忙（顺便制造热闹）。", ja: "次期副会長を目指す櫻子は、向日葵と一緒に生徒会で先輩の綾乃を手伝う。", en: "Sakurako helps Ayano with council work alongside Himawari. She hopes to take over as vice president." },
    curve: -16,
  },
  {
    id: 'rel_ayano_himawari',
    from: 'char_sugiura_ayano',
    to: 'char_furutani_himawari',
    kind: 'club',
    label: { zh: "学生会得力后辈", ja: "頼れる生徒会の後輩", en: "A dependable junior" },
    detail: { zh: "向日葵端庄认真、擅长料理与文书，是绫乃十分信赖的一年级学生会后辈。", ja: "1年生の向日葵は生徒会で綾乃の後輩。礼儀正しく、書類仕事も手伝う頼もしい存在。", en: "First-year council member Himawari is polite, dependable and helps Ayano with the paperwork." },
    curve: 22,
  },

  // 同班与教师组
  {
    id: 'rel_akari_sakurako',
    from: 'char_akaza_akari',
    to: 'char_oomuro_sakurako',
    kind: 'school',
    label: { zh: "一年级同学", ja: "七森中の同級生", en: "First-year schoolmates" },
    detail: { zh: "灯里和樱子都是七森中的一年级生，常和同年级的千夏、向日葵一起度过课间时光。", ja: "あかりと櫻子は七森中の1年生。同じ学年のちなつ、向日葵と休み時間を過ごすことも多い。", en: "Akari and Sakurako are first-years at Nanamori and spend breaks with Chinatsu and Himawari." },
    curve: 24,
  },
  {
    id: 'rel_nana_hatsumi',
    from: 'char_nishigaki_nana',
    to: 'char_kitamiya_hatsumi',
    kind: 'school',
    label: { zh: "教职工同事", ja: "七森中の同僚", en: "Fellow teachers" },
    detail: { zh: "奈奈在七森中教理科，初美教家政，两人是同事。", ja: "奈々は理科、初美は家庭科を担当する七森中の同僚。", en: "Nana teaches science and Hatsumi teaches home economics at Nanamori Middle School." },
    curve: -14,
  },
  {
    id: 'rel_nana_tsubasa',
    from: 'char_nishigaki_nana',
    to: 'char_minamino_tsubasa',
    kind: 'school',
    label: { zh: "教师组伙伴", ja: "七森中の同僚", en: "Fellow teachers" },
    detail: { zh: "奈奈负责理科，翼负责体育，两人同在七森中任教。", ja: "二人とも七森中の教師。奈々は理科を、つばさは体育を担当する。", en: "Both teach at Nanamori. Nana takes the science classes and Tsubasa teaches PE." },
    curve: 16,
  },
  {
    id: 'rel_hoko_hatsumi',
    from: 'char_toushi_hoko',
    to: 'char_kitamiya_hatsumi',
    kind: 'school',
    label: { zh: "七森中教师同僚", ja: "美術と家庭科の先生", en: "Art and home economics" },
    detail: { zh: "美术老师志帆子与家庭科老师初美，共同组成温馨轻松的七森中大人组。", ja: "志帆子は美術、初美は家庭科を教える七森中の同僚。", en: "Shihoko teaches art and Hatsumi teaches home economics. The two are colleagues at Nanamori." },
    curve: 18,
  },
]
