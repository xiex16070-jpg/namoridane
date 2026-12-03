import { describe, expect, it } from 'vitest'
import { parsePath } from '../src/lib/router'

describe('shared archive links', () => {
  it('keeps question marks inside search terms', () => {
    expect(parsePath('/search?q=え？?&year=2022').query.get('q')).toBe('え？?')
  })
  it('leaves a truncated percent escape for the missing-entry page', () => {
    expect(parsePath('/item/%E3%81/')).toMatchObject({ name: 'item', param: '%E3%81' })
  })
  it('decodes legacy hash links once', () => {
    expect(parsePath('#/storyline/%E3%81%82%2520/').param).toBe('あ%20')
  })
})
