import { describe, expect, it } from 'vitest'
import { splitIntro } from '../components/shared/HomeHero'

describe('splitIntro', () => {
  it('splits Notion-style markdown with <br/> spacer lines', () => {
    const { opener, rest } = splitIntro('First line.\n<br/>\nSecond paragraph.\n<br/>\n**Bold** third.')
    expect(opener).toBe('First line.')
    expect(rest).toBe('Second paragraph.\n\n**Bold** third.')
  })

  it('splits markdown with blank-line paragraphs', () => {
    const { opener, rest } = splitIntro('First line.\n\nSecond paragraph.\n\nThird.')
    expect(opener).toBe('First line.')
    expect(rest).toBe('Second paragraph.\n\nThird.')
  })
})
