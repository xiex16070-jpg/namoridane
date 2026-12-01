export const TRANSLATION_PARTS = 32

export function translationPart(route, id = '') {
  if (route === 'item' && id) return String(id.charCodeAt(id.length - 1) % TRANSLATION_PARTS)
  return ['search', 'storyline'].includes(route) ? 'all' : ''
}
