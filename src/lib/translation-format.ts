export interface StructuredTranslationSection {
  tag: string
  body: string
  tone: 'dialogue' | 'caption' | 'context' | 'pun' | 'plain'
}

const SECTION_PATTERNS: [RegExp, StructuredTranslationSection['tone']][] = [
  [/^【(图内台词|画面台词|台词|图内文字|作中の台詞|Dialogue)】\s*(.*)$/, 'dialogue'],
  [/^【(作者文案|原帖文案|文案|作者コメント|Artist’s caption|Artist's caption)】\s*(.*)$/, 'caption'],
  [/^【(情境与补充|画面情景|故事上下文|背景与上下文|情景与上下文|場面と背景|Scene notes)】\s*(.*)$/, 'context'],
  [/^【(谐音梗\s*\/\s*注释|谐音梗|注释|梗解析|冷笑话解析|言葉遊び・注釈|Wordplay and notes)】\s*(.*)$/, 'pun'],
]

/** 把三语结构化译文段落拆为带语义色调的卡片数组 */
export function parseStructuredZh(text: string): StructuredTranslationSection[] {
  const lines = text
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
  const sections: StructuredTranslationSection[] = []
  for (const line of lines) {
    let matched = false
    for (const [re, tone] of SECTION_PATTERNS) {
      const m = re.exec(line)
      if (m) {
        sections.push({ tag: m[1].trim(), body: m[2].trim(), tone })
        matched = true
        break
      }
    }
    if (!matched) {
      const generic = /^【([^】]+)】\s*(.*)$/.exec(line)
      if (generic) {
        sections.push({ tag: generic[1].trim(), body: generic[2].trim(), tone: 'plain' })
      } else if (sections.length) {
        sections[sections.length - 1].body += `\n${line}`
      } else {
        sections.push({ tag: '', body: line, tone: 'plain' })
      }
    }
  }
  return sections
}
