import { describe, expect, it } from 'vitest'
import { projectSlug, slugify } from '../../shared/slug'

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('Handmade by Honey')).toBe('handmade-by-honey')
  })

  it('collapses runs of non-alphanumeric characters', () => {
    expect(slugify('Witty  Manager   V3!')).toBe('witty-manager-v3')
  })

  it('strips leading and trailing hyphens', () => {
    expect(slugify('  --Hello World--  ')).toBe('hello-world')
  })

  it('handles characters that would otherwise break a URL', () => {
    expect(slugify('C++ / .NET & Friends')).toBe('c-net-friends')
  })

  it('returns an empty string when nothing usable remains', () => {
    expect(slugify('!!!')).toBe('')
  })
})

describe('projectSlug', () => {
  it('prefers an explicit slug', () => {
    expect(projectSlug({ id: 'abc', title: 'Title', slug: 'my-slug' })).toBe('my-slug')
  })

  it('falls back to the title when no slug is set', () => {
    expect(projectSlug({ id: 'abc', title: 'Handmade by Honey' })).toBe('handmade-by-honey')
  })

  it('falls back to the id when the title slugifies to nothing', () => {
    expect(projectSlug({ id: 'abc123', title: '!!!' })).toBe('abc123')
  })

  it('ignores an empty explicit slug', () => {
    expect(projectSlug({ id: 'abc', title: 'Real Title', slug: '' })).toBe('real-title')
  })

  it('slugifies an explicit slug that contains unsafe characters', () => {
    expect(projectSlug({ id: 'abc', title: 'T', slug: 'My Slug!' })).toBe('my-slug')
  })
})
