import { describe, expect, it } from 'vitest'
import {
  clampIndex,
  DECK_SECTIONS,
  nextIndex,
  previousIndex,
  resolveSectionIndex,
  sectionFromQuery,
} from '../../shared/deck'

describe('deck sections', () => {
  it('is a non-empty ordered list of unique ids', () => {
    expect(DECK_SECTIONS.length).toBeGreaterThan(0)
    const ids = DECK_SECTIONS.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('starts on home', () => {
    expect(DECK_SECTIONS[0]!.id).toBe('home')
  })
})

describe('clampIndex', () => {
  it('keeps an index inside the range', () => {
    expect(clampIndex(0, 6)).toBe(0)
    expect(clampIndex(5, 6)).toBe(5)
  })

  it('clamps past the ends', () => {
    expect(clampIndex(-3, 6)).toBe(0)
    expect(clampIndex(99, 6)).toBe(5)
  })

  it('truncates fractions', () => {
    expect(clampIndex(2.9, 6)).toBe(2)
  })

  it('is safe for an empty deck and non-finite input', () => {
    expect(clampIndex(3, 0)).toBe(0)
    expect(clampIndex(Number.NaN, 6)).toBe(0)
    expect(clampIndex(Number.POSITIVE_INFINITY, 6)).toBe(0)
  })
})

describe('nextIndex / previousIndex', () => {
  it('moves by one', () => {
    expect(nextIndex(2, 6)).toBe(3)
    expect(previousIndex(2, 6)).toBe(1)
  })

  it('stops at the ends instead of wrapping', () => {
    expect(nextIndex(5, 6)).toBe(5)
    expect(previousIndex(0, 6)).toBe(0)
  })
})

describe('resolveSectionIndex', () => {
  it('finds a known section', () => {
    expect(resolveSectionIndex(DECK_SECTIONS, 'stack')).toBe(3)
  })

  it('falls back to the first slide for unknown or empty input', () => {
    expect(resolveSectionIndex(DECK_SECTIONS, 'nope')).toBe(0)
    expect(resolveSectionIndex(DECK_SECTIONS, null)).toBe(0)
    expect(resolveSectionIndex(DECK_SECTIONS, undefined)).toBe(0)
    expect(resolveSectionIndex(DECK_SECTIONS, '')).toBe(0)
  })
})

describe('sectionFromQuery', () => {
  it('reads a plain string', () => {
    expect(sectionFromQuery({ section: 'projects' })).toBe('projects')
  })

  it('reads the first entry of a repeated parameter', () => {
    expect(sectionFromQuery({ section: ['stack', 'projects'] })).toBe('stack')
  })

  it('returns null for missing or non-string values', () => {
    expect(sectionFromQuery({})).toBeNull()
    expect(sectionFromQuery({ section: 42 })).toBeNull()
    expect(sectionFromQuery({ section: [1, 2] })).toBeNull()
  })
})
