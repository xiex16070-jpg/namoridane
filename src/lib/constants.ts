import type { CharacterProfile, Dimension, StudyNotes, Tag } from '../types'
import { translate } from '../i18n/core'

/** 内置标签维度，可在界面里改名或新增自定义维度 */
export const BUILTIN_DIMENSIONS: Dimension[] = [
  { id: 'character', name: '人物 / 角色', order: 0, builtIn: true },
  { id: 'scene', name: '使用场景', order: 1, builtIn: true },
  { id: 'mood', name: '情绪', order: 2, builtIn: true },
  { id: 'element', name: '画面元素', order: 3, builtIn: true },
  { id: 'technique', name: '技法', order: 4, builtIn: true },
]

export const EXTRA_DIMENSIONS: Dimension[] = [
  { id: 'custom', name: '其他', order: 5, builtIn: true },
]

export const TAG_COLORS = [
  '#b0553b',
  '#c07a3e',
  '#b68a4b',
  '#7d8a52',
  '#5f7663',
  '#4f7f7a',
  '#5b7f9c',
  '#6d6c9c',
  '#8d6a92',
  '#a45c76',
  '#8a6a4f',
  '#6f6a5f',
]

/** 预置主要角色、家属与《大室家》同学；稳定 id 便于跨设备合并 JSON。 */
export const CHARACTER_PRESETS = [
  { id: 'char_akaza_akari', name: '赤座灯里', color: '#b0553b', series: '摇曳百合' },
  { id: 'char_toshinou_kyouko', name: '岁纳京子', color: '#c07a3e', series: '摇曳百合' },
  { id: 'char_funami_yui', name: '船见结衣', color: '#5f7663', series: '摇曳百合' },
  { id: 'char_yoshikawa_chinatsu', name: '吉川千夏', color: '#a45c76', series: '摇曳百合' },
  { id: 'char_sugiura_ayano', name: '杉浦绫乃', color: '#8d6a92', series: '摇曳百合' },
  { id: 'char_ikeda_chitose', name: '池田千岁', color: '#5b7f9c', series: '摇曳百合' },
  { id: 'char_oomuro_sakurako', name: '大室樱子', color: '#b68a4b', series: '摇曳百合' },
  { id: 'char_furutani_himawari', name: '古谷向日葵', color: '#6d6c9c', series: '摇曳百合' },
  { id: 'char_oomuro_nadeshiko', name: '大室抚子', color: '#4f7f7a', series: '大室家' },
  { id: 'char_oomuro_hanako', name: '大室花子', color: '#7d8a52', series: '大室家' },
  { id: 'char_matsumoto_rise', name: '松本理世', color: '#8a6a4f', series: '相关角色' },
  { id: 'char_nishigaki_nana', name: '西垣奈奈', color: '#6f6a5f', series: '相关角色' },
  { id: 'char_toushi_hoko', name: '东志帆子', color: '#8d6a92', series: '相关角色' },
  { id: 'char_kitamiya_hatsumi', name: '北宫初美', color: '#5b7f9c', series: '相关角色' },
  { id: 'char_minamino_tsubasa', name: '南野翼', color: '#7d8a52', series: '相关角色' },
  { id: 'char_furutani_kaede', name: '古谷枫', color: '#b68a4b', series: '相关角色' },
  { id: 'char_akaza_akane', name: '赤座茜', color: '#b0553b', series: '相关角色' },
  { id: 'char_yoshikawa_tomoko', name: '吉川友子', color: '#a45c76', series: '相关角色' },
  { id: 'char_ikeda_chizuru', name: '池田千鹤', color: '#5b7f9c', series: '相关角色' },
  { id: 'char_funami_mari', name: '船见真理', color: '#4f7f7a', series: '相关角色' },
] as const

/** 预置角色资料；用户在编辑面板保存后写入 characters[].profile 覆盖这里 */
export const CHARACTER_PROFILES: Readonly<Record<string, CharacterProfile>> = {
  char_akaza_akari: {
    cv: '三上枝织',
    role: '一年级 · 娱乐部',
    traits: '灯里性格温柔，常因存在感太弱而被同伴忽略。',
  },
  char_toshinou_kyouko: {
    cv: '大坪由佳',
    role: '二年级 · 娱乐部',
    traits: '京子喜欢画同人漫画，也爱吃朗姆葡萄干冰淇淋。她的点子总能把大家卷进来。',
  },
  char_funami_yui: {
    cv: '津田美波',
    role: '二年级 · 娱乐部',
    traits: '结衣是京子的青梅竹马。她独自生活，擅长料理和电子游戏。',
  },
  char_yoshikawa_chinatsu: {
    cv: '大久保瑠美',
    role: '一年级 · 娱乐部',
    traits: '千夏一心向往结衣前辈，她独特的画风也让大家过目难忘。',
  },
  char_sugiura_ayano: {
    cv: '藤田咲',
    role: '二年级 · 学生会副会长',
    traits: '绫乃做事认真，却很难向京子坦率地表达心意。她爱吃布丁，常说地名谐音梗。',
  },
  char_ikeda_chitose: {
    cv: '丰崎爱生',
    role: '二年级 · 学生会',
    traits: '千岁操着关西口音，喜欢撮合绫乃与京子，也爱吃腌菜。',
  },
  char_matsumoto_rise: {
    cv: '后藤沙绪里',
    role: '三年级 · 学生会会长',
    traits: '理世说话声音极轻，与能听懂她的西垣老师很亲近。',
  },
  char_furutani_himawari: {
    cv: '三森铃子',
    role: '一年级 · 学生会',
    traits: '向日葵说话端庄，和邻居樱子从小一起长大。她很照顾妹妹枫。',
  },
  char_oomuro_nadeshiko: {
    cv: '斋藤千和',
    role: '大室家长女 · 高中生',
    traits: '身为大姐，抚子常能冷静地应对樱子带来的骚动。',
  },
  char_oomuro_sakurako: {
    cv: '加藤英美里',
    role: '大室家次女 · 一年级学生会成员',
    traits: '樱子在家排行第二，在学校参加学生会。她和青梅竹马向日葵争当下一任副会长。',
  },
  char_oomuro_hanako: {
    cv: '日高里菜',
    role: '大室家三女 · 小学生',
    traits: '花子年纪最小，却很懂事，常常反过来照顾姐姐樱子。',
  },
  char_akaza_akane: {
    cv: '堀江由衣',
    role: '赤座家 · 灯里的姐姐',
    traits: '茜和千夏的姐姐友子是朋友。她非常疼爱灯里，还收集了许多妹妹的照片。',
  },
  char_yoshikawa_tomoko: {
    cv: '石川绫乃',
    role: '吉川家 · 千夏的姐姐',
    traits: '友子疼爱千夏，也常和好友赤座茜一起出门。',
  },
  char_funami_mari: {
    cv: '内田真礼',
    role: '船见家 · 结衣的小亲戚',
    traits: '真理很喜欢小魔女米拉库露，也喜欢让结衣陪她一起看。',
  },
  char_ikeda_chizuru: {
    cv: '仓口桃',
    role: '池田家 · 千岁的双胞胎妹妹',
    traits: '千鹤很在意姐姐，想象千岁和绫乃在一起时会流口水。',
  },
  char_furutani_kaede: {
    cv: '内田彩',
    role: '古谷家 · 向日葵的妹妹',
    traits: '枫是向日葵的妹妹，和邻居花子也很要好。',
  },
  char_nishigaki_nana: {
    cv: '白石凉子',
    role: '理科老师、科学家',
    traits:
      '热衷科学实验，但经常在学校里引起爆炸；和学生会长松本理世关系很好，自称其为「爆友」，也是全校唯一能听懂并正常与寡言的松本理世交流的人。',
  },
  char_toushi_hoko: {
    cv: '桥本千波',
    role: '美术老师',
    traits: '总是笑脸迎人，非常有亲和力；与西垣奈奈是高中同学，关系十分要好，一直很想为奈奈画像。',
  },
  char_kitamiya_hatsumi: {
    cv: '新井里美',
    role: '家庭经济课老师',
    traits: '初美负责七森中的家政课，绘日记里有她穿着围裙讲料理的画面。',
  },
  char_minamino_tsubasa: {
    cv: '渡部优衣',
    role: '七森中 · 体育老师',
    traits: '翼负责七森中的体育课。绘日记里，她穿着运动外套，肩上扛着球棒。',
  },
}

/** 缺省时回退到预置资料，避免旧数据没有 profile 字段时卡片空白 */
export function presetCharacterProfile(id: string): CharacterProfile | undefined {
  return CHARACTER_PROFILES[id]
}

export function defaultCharacterTags(): Tag[] {
  return CHARACTER_PRESETS.map((character) => ({
    id: character.id,
    name: character.name,
    dimensionId: 'character',
    color: character.color,
    createdAt: '2026-01-01T00:00:00.000Z',
  }))
}

/** 只有这些预置角色在 public/characters/<id>.webp 有占位头像；其余用首字占位 */
const PRESET_AVATAR_IDS: ReadonlySet<string> = new Set([
  'char_akaza_akari',
  'char_toshinou_kyouko',
  'char_funami_yui',
  'char_yoshikawa_chinatsu',
  'char_sugiura_ayano',
  'char_ikeda_chitose',
  'char_oomuro_sakurako',
  'char_furutani_himawari',
  'char_oomuro_nadeshiko',
  'char_oomuro_hanako',
  'char_matsumoto_rise',
  'char_nishigaki_nana',
  'char_furutani_kaede',
  'char_akaza_akane',
  'char_yoshikawa_tomoko',
  'char_ikeda_chizuru',
  'char_funami_mari',
])

const CHARACTER_PRESET_ORDER: ReadonlyMap<string, number> = new Map(
  CHARACTER_PRESETS.map((character, index) => [character.id, index]),
)

/** 角色统一排序：预置角色按定义顺序，自定义角色排在后面按添加时间；图鉴、芯片与选择器共用 */
export function compareCharacterTags(a: Tag, b: Tag): number {
  const ai = CHARACTER_PRESET_ORDER.get(a.id)
  const bi = CHARACTER_PRESET_ORDER.get(b.id)
  if (ai !== undefined || bi !== undefined) {
    if (ai === undefined) return 1
    if (bi === undefined) return -1
    return ai - bi
  }
  return a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)
}

export function sortCharacterTags(tags: Tag[]): Tag[] {
  return [...tags].sort(compareCharacterTags)
}

/** 预置角色在 public/characters/<id>.webp 有占位头像；用户新增角色返回 null */
export function presetAvatarPath(tagId: string): string | null {
  return PRESET_AVATAR_IDS.has(tagId) ? `characters/${tagId}.webp` : null
}

export function studyFields(): { key: keyof StudyNotes; label: string; hint: string }[] {
  return [
    {
      key: 'composition',
      label: translate('lib.studyFields.composition.label'),
      hint: translate('lib.studyFields.composition.hint'),
    },
    {
      key: 'palette',
      label: translate('lib.studyFields.palette.label'),
      hint: translate('lib.studyFields.palette.hint'),
    },
    {
      key: 'linework',
      label: translate('lib.studyFields.linework.label'),
      hint: translate('lib.studyFields.linework.hint'),
    },
    {
      key: 'expression',
      label: translate('lib.studyFields.expression.label'),
      hint: translate('lib.studyFields.expression.hint'),
    },
    {
      key: 'memo',
      label: translate('lib.studyFields.memo.label'),
      hint: translate('lib.studyFields.memo.hint'),
    },
  ]
}

export const STICKER_SIZES = [240, 512] as const

export const EMPTY_STUDY: StudyNotes = {
  composition: '',
  palette: '',
  linework: '',
  expression: '',
  memo: '',
}
