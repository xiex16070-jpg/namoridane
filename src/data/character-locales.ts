import type { Locale } from '../i18n/core'
import type { CharacterProfile } from '../types'

type Localized = Record<Locale, string>
interface CharacterCopy {
  name: Localized
  cv: Localized
  role: Localized
  traits: Localized
}

// Japanese character and voice credits: https://mediaarts-db.artmuseums.go.jp/id/C15726
// The three Omuro sisters: https://ohmuroke.com/?id=character
export const CHARACTER_COPY: Readonly<Record<string, CharacterCopy>> = {
  char_akaza_akari: {
    name: { zh: "赤座灯里", ja: "赤座あかり", en: "Akari Akaza" },
    cv: { zh: "三上枝织", ja: "三上枝織", en: "Shiori Mikami" },
    role: { zh: "一年级 · 娱乐部", ja: "中学1年・ごらく部", en: "First year · Amusement Club" },
    traits: { zh: "灯里性格温柔，常因存在感太弱而被同伴忽略。", ja: "心優しいごらく部員。影が薄く、友達に気付いてもらえないこともある。", en: "A kind-hearted club member whose friends sometimes fail to notice she is there." },
  },
  char_toshinou_kyouko: {
    name: { zh: "岁纳京子", ja: "歳納京子", en: "Kyoko Toshino" },
    cv: { zh: "大坪由佳", ja: "大坪由佳", en: "Yuka Otsubo" },
    role: { zh: "二年级 · 娱乐部", ja: "中学2年・ごらく部", en: "Second year · Amusement Club" },
    traits: { zh: "京子喜欢画同人漫画，也爱吃朗姆葡萄干冰淇淋。她的点子总能把大家卷进来。", ja: "同人漫画を描くのが好きで、ラムレーズンアイスが大好物。思いつきにみんなを巻き込む。", en: "Kyoko draws fan comics, loves rum raisin ice cream and ropes her friends into her latest ideas." },
  },
  char_funami_yui: {
    name: { zh: "船见结衣", ja: "船見結衣", en: "Yui Funami" },
    cv: { zh: "津田美波", ja: "津田美波", en: "Minami Tsuda" },
    role: { zh: "二年级 · 娱乐部", ja: "中学2年・ごらく部", en: "Second year · Amusement Club" },
    traits: { zh: "结衣是京子的青梅竹马。她独自生活，擅长料理和电子游戏。", ja: "京子の幼なじみで、一人暮らしをしている。料理とゲームが得意。", en: "Kyoko’s level-headed childhood friend lives on her own and is good at cooking and video games." },
  },
  char_yoshikawa_chinatsu: {
    name: { zh: "吉川千夏", ja: "吉川ちなつ", en: "Chinatsu Yoshikawa" },
    cv: { zh: "大久保瑠美", ja: "大久保瑠美", en: "Rumi Okubo" },
    role: { zh: "一年级 · 娱乐部", ja: "中学1年・ごらく部", en: "First year · Amusement Club" },
    traits: { zh: "千夏一心向往结衣前辈，她独特的画风也让大家过目难忘。", ja: "結衣先輩に憧れるピンクのツインテールの女の子。絵には独特の迫力がある。", en: "Chinatsu adores Yui, her senior in the club. Her pink pigtails and startling drawings are both quite memorable." },
  },
  char_sugiura_ayano: {
    name: { zh: "杉浦绫乃", ja: "杉浦綾乃", en: "Ayano Sugiura" },
    cv: { zh: "藤田咲", ja: "藤田咲", en: "Saki Fujita" },
    role: { zh: "二年级 · 学生会副会长", ja: "中学2年・生徒会副会長", en: "Second year · Council vice president" },
    traits: { zh: "绫乃做事认真，却很难向京子坦率地表达心意。她爱吃布丁，常说地名谐音梗。", ja: "生真面目な副会長。京子を意識しているが、なかなか素直になれない。プリンと地名を使ったダジャレが好き。", en: "The diligent vice president has a soft spot for pudding, place-name puns and Kyoko, though she finds that last one hard to admit." },
  },
  char_ikeda_chitose: {
    name: { zh: "池田千岁", ja: "池田千歳", en: "Chitose Ikeda" },
    cv: { zh: "丰崎爱生", ja: "豊崎愛生", en: "Aki Toyosaki" },
    role: { zh: "二年级 · 学生会", ja: "中学2年・生徒会", en: "Second year · Student Council" },
    traits: { zh: "千岁操着关西口音，喜欢撮合绫乃与京子，也爱吃腌菜。", ja: "関西弁で話す綾乃の親友。京子と綾乃の仲を応援している。漬物が好き。", en: "Ayano’s gentle friend speaks in a Kansai dialect, loves pickles and would dearly like to see Ayano and Kyoko get together." },
  },
  char_matsumoto_rise: {
    name: { zh: "松本理世", ja: "松本りせ", en: "Rise Matsumoto" },
    cv: { zh: "后藤沙绪里", ja: "後藤沙緒里", en: "Saori Goto" },
    role: { zh: "三年级 · 学生会会长", ja: "中学3年・生徒会長", en: "Third year · Council president" },
    traits: { zh: "理世说话声音极轻，与能听懂她的西垣老师很亲近。", ja: "とても小さな声で話す生徒会長。声を聞き取れる西垣先生と仲が良い。", en: "Rise speaks so softly that few people can hear her. Science teacher Nana is particularly good at understanding her." },
  },
  char_furutani_himawari: {
    name: { zh: "古谷向日葵", ja: "古谷向日葵", en: "Himawari Furutani" },
    cv: { zh: "三森铃子", ja: "三森すずこ", en: "Suzuko Mimori" },
    role: { zh: "一年级 · 学生会", ja: "中学1年・生徒会", en: "First year · Student Council" },
    traits: { zh: "向日葵说话端庄，和邻居樱子从小一起长大。她很照顾妹妹枫。", ja: "丁寧な言葉遣いの生徒会役員。お隣の櫻子とは幼なじみで、妹の楓の面倒もよく見る。", en: "A courteous council member, Himawari grew up next door to Sakurako and looks after her younger sister Kaede." },
  },
  char_oomuro_nadeshiko: {
    name: { zh: "大室抚子", ja: "大室撫子", en: "Nadeshiko Omuro" },
    cv: { zh: "斋藤千和", ja: "斎藤千和", en: "Chiwa Saito" },
    role: { zh: "大室家长女 · 高中生", ja: "大室家の長女・高校生", en: "Eldest Omuro sister · High school" },
    traits: { zh: "身为大姐，抚子常能冷静地应对樱子带来的骚动。", ja: "大室家の長女。櫻子が騒ぎを起こしても落ち着いて受け止める。", en: "The eldest Omuro sister usually keeps her cool, even when Sakurako causes a commotion." },
  },
  char_oomuro_sakurako: {
    name: { zh: "大室樱子", ja: "大室櫻子", en: "Sakurako Omuro" },
    cv: { zh: "加藤英美里", ja: "加藤英美里", en: "Emiri Kato" },
    role: { zh: "大室家次女 · 一年级学生会成员", ja: "大室家の次女・中学1年の生徒会役員", en: "Middle Omuro sister · First-year council member" },
    traits: { zh: "樱子在家排行第二，在学校参加学生会。她和青梅竹马向日葵争当下一任副会长。", ja: "大室家の次女。七森中の生徒会に所属し、幼なじみの向日葵と次期副会長の座を競う。", en: "At home, Sakurako is the middle sister. At school, she and her childhood friend Himawari are rivals for the next council vice presidency." },
  },
  char_oomuro_hanako: {
    name: { zh: "大室花子", ja: "大室花子", en: "Hanako Omuro" },
    cv: { zh: "日高里菜", ja: "日高里菜", en: "Rina Hidaka" },
    role: { zh: "大室家三女 · 小学生", ja: "大室家の三女・小学生", en: "Youngest Omuro sister · Elementary school" },
    traits: { zh: "花子年纪最小，却很懂事，常常反过来照顾姐姐樱子。", ja: "大室家でいちばん年下のしっかり者。姉の櫻子の世話を焼くことも多い。", en: "The youngest sister is surprisingly self-reliant and often ends up looking after Sakurako." },
  },
  char_akaza_akane: {
    name: { zh: "赤座茜", ja: "赤座あかね", en: "Akane Akaza" },
    cv: { zh: "堀江由衣", ja: "堀江由衣", en: "Yui Horie" },
    role: { zh: "赤座家 · 灯里的姐姐", ja: "赤座家・あかりの姉", en: "Akaza family · Akari’s older sister" },
    traits: { zh: "茜和千夏的姐姐友子是朋友。她非常疼爱灯里，还收集了许多妹妹的照片。", ja: "あかりを溺愛する姉。妹の写真をたくさん持っている。ちなつの姉、ともことは友人同士。", en: "Akane adores her little sister Akari and keeps a collection of her photos. She is friends with Tomoko, Chinatsu’s older sister." },
  },
  char_yoshikawa_tomoko: {
    name: { zh: "吉川友子", ja: "吉川ともこ", en: "Tomoko Yoshikawa" },
    cv: { zh: "石川绫乃", ja: "石川綾乃", en: "Ayano Ishikawa" },
    role: { zh: "吉川家 · 千夏的姐姐", ja: "吉川家・ちなつの姉", en: "Yoshikawa family · Chinatsu’s older sister" },
    traits: { zh: "友子疼爱千夏，也常和好友赤座茜一起出门。", ja: "ちなつの穏やかな姉。赤座あかねと仲が良く、絵日記にも二人で登場する。", en: "Chinatsu’s gentle older sister is close to Akane Akaza. The two also appear together in the diary." },
  },
  char_funami_mari: {
    name: { zh: "船见真理", ja: "船見まり", en: "Mari Funami" },
    cv: { zh: "内田真礼", ja: "内田真礼", en: "Maaya Uchida" },
    role: { zh: "船见家 · 结衣的小亲戚", ja: "船見家・結衣の親戚の子", en: "Funami family · Yui’s young relative" },
    traits: { zh: "真理很喜欢小魔女米拉库露，也喜欢让结衣陪她一起看。", ja: "結衣の親戚の女の子。『魔女っ娘ミラクるん』が大好きで、結衣と一緒にDVDを見ることもある。", en: "Yui’s young relative loves the magical-girl series Mirakurun and asking Yui to watch it with her." },
  },
  char_ikeda_chizuru: {
    name: { zh: "池田千鹤", ja: "池田千鶴", en: "Chizuru Ikeda" },
    cv: { zh: "仓口桃", ja: "倉口桃", en: "Momo Kuraguchi" },
    role: { zh: "池田家 · 千岁的双胞胎妹妹", ja: "池田家・千歳の双子の妹", en: "Ikeda family · Chitose’s younger twin" },
    traits: { zh: "千鹤很在意姐姐，想象千岁和绫乃在一起时会流口水。", ja: "千歳の双子の妹。姉を大切に思っていて、千歳と綾乃のことを想像するとよだれが出てしまう。", en: "Devoted to her twin sister, Chizuru gets carried away imagining Chitose and Ayano together." },
  },
  char_furutani_kaede: {
    name: { zh: "古谷枫", ja: "古谷楓", en: "Kaede Furutani" },
    cv: { zh: "内田彩", ja: "内田彩", en: "Aya Uchida" },
    role: { zh: "古谷家 · 向日葵的妹妹", ja: "古谷家・向日葵の妹", en: "Furutani family · Himawari’s younger sister" },
    traits: { zh: "枫是向日葵的妹妹，和邻居花子也很要好。", ja: "向日葵の妹。お隣の大室家の花子とも仲が良い。", en: "Himawari’s little sister also enjoys spending time with Hanako, her neighbor from the Omuro family." },
  },
  char_nishigaki_nana: {
    name: { zh: "西垣奈奈", ja: "西垣奈々", en: "Nana Nishigaki" },
    cv: { zh: "白石凉子", ja: "白石涼子", en: "Ryoko Shiraishi" },
    role: { zh: "七森中 · 理科老师", ja: "七森中・理科教師", en: "Nanamori · Science teacher" },
    traits: { zh: "奈奈热衷于做科学实验，和安静的学生会长理世特别合得来。", ja: "実験が大好きな理科教師。小さな声で話す生徒会長のりせと気が合う。", en: "Nana loves experiments and gets on particularly well with Rise, the soft-spoken student council president." },
  },
  char_toushi_hoko: {
    name: { zh: "东志帆子", ja: "東志帆子", en: "Shihoko Azuma" },
    cv: { zh: "桥本千波", ja: "橋本ちなみ", en: "Chinami Hashimoto" },
    role: { zh: "七森中 · 美术老师", ja: "七森中・美術教師", en: "Nanamori · Art teacher" },
    traits: { zh: "志帆子和奈奈是高中同学，她很想请这位老朋友当绘画模特。", ja: "西垣先生とは高校時代の同級生。奈々に絵のモデルを頼みたいと思っている。", en: "Shihoko went to high school with Nana and would love to draw her old friend’s portrait." },
  },
  char_kitamiya_hatsumi: {
    name: { zh: "北宫初美", ja: "北宮初美", en: "Hatsumi Kitamiya" },
    cv: { zh: "新井里美", ja: "新井里美", en: "Satomi Arai" },
    role: { zh: "七森中 · 家政老师", ja: "七森中・家庭科教師", en: "Nanamori · Home economics teacher" },
    traits: { zh: "初美负责七森中的家政课，绘日记里有她穿着围裙讲料理的画面。", ja: "七森中の家庭科教師。絵日記にはエプロン姿で料理について話す場面もある。", en: "Hatsumi teaches home economics. In the diary, she can be seen in her apron giving cooking advice." },
  },
  char_minamino_tsubasa: {
    name: { zh: "南野翼", ja: "南野つばさ", en: "Tsubasa Minamino" },
    cv: { zh: "渡部优衣", ja: "渡部優衣", en: "Yui Watanabe" },
    role: { zh: "七森中 · 体育老师", ja: "七森中・体育教師", en: "Nanamori · PE teacher" },
    traits: { zh: "翼负责七森中的体育课。绘日记里，她穿着运动外套，肩上扛着球棒。", ja: "七森中の体育教師。絵日記にはジャージを着てバットを肩に担ぐ姿も描かれている。", en: "Tsubasa teaches PE. One diary drawing shows her in a track jacket with a baseball bat resting on her shoulder." },
  },
}

export function localizedCharacterName(id: string, locale: Locale, fallback?: string): string {
  if (locale === 'zh' && fallback) return fallback
  return CHARACTER_COPY[id]?.name[locale] ?? fallback ?? id
}

export function localizedCharacterProfile(id: string, locale: Locale, profile?: CharacterProfile): CharacterProfile | undefined {
  const copy = CHARACTER_COPY[id]
  if (!copy) return profile
  if (locale === 'zh' && profile) return profile
  return { role: copy.role[locale], cv: copy.cv[locale], traits: copy.traits[locale] }
}
