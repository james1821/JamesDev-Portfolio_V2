import { describe, expect, it } from 'vitest'
import {
  bubbleIntro,
  bubbleMessages,
  bubbleScript,
  workBullets,
} from '../../shared/bubble'
import type { CurrentWork, Project } from '../../shared/types'

function work(overrides: Partial<CurrentWork> & { id: string }): CurrentWork {
  return {
    title: 'Untitled',
    description: '',
    image: '',
    active: true,
    order: 1,
    ...overrides,
  }
}

function project(overrides: Partial<Project> & { id: string }): Project {
  return {
    title: 'Untitled',
    description: '',
    image: '',
    tech: [],
    demo: '',
    github: '',
    featured: false,
    order: 1,
    ...overrides,
  }
}

describe('workBullets', () => {
  it('prefers the authored bullets', () => {
    expect(workBullets({ bullets: ['One', 'Two'], description: 'ignored' })).toEqual([
      'One',
      'Two',
    ])
  })

  it('trims blank entries out of the authored bullets', () => {
    expect(workBullets({ bullets: [' One ', '', '  '], description: '' })).toEqual(['One'])
  })

  it('splits a dash-written description back into points', () => {
    expect(
      workBullets({ description: '-Currently polishing the UI\n-Fixing bugs' }),
    ).toEqual(['Currently polishing the UI', 'Fixing bugs'])
  })

  it('splits a plain multiline description', () => {
    expect(workBullets({ description: 'First point\nSecond point' })).toEqual([
      'First point',
      'Second point',
    ])
  })

  it('keeps a single-line description as one point', () => {
    expect(workBullets({ description: 'Just one line' })).toEqual(['Just one line'])
  })

  it('returns nothing when there is no text at all', () => {
    expect(workBullets({ description: '' })).toEqual([])
  })

  it('strips mixed bullet markers', () => {
    expect(workBullets({ description: '*One\n• Two\n- Three' })).toEqual([
      'One',
      'Two',
      'Three',
    ])
  })
})

describe('bubbleIntro', () => {
  it('uses the configured greeting', () => {
    expect(bubbleIntro({ bubbleIntro: 'Hey there.' }).text).toBe('Hey there.')
  })

  it('falls back when the greeting is blank', () => {
    expect(bubbleIntro({ bubbleIntro: '  ' }).text).toContain('what I have been building')
  })

  it('falls back when the greeting is missing entirely', () => {
    expect(bubbleIntro({}).text?.length).toBeGreaterThan(0)
  })

  it('has no href, so the greeting is not a link', () => {
    expect(bubbleIntro({ bubbleIntro: 'Hi' }).href).toBeUndefined()
  })

  it('has no bullets, since it is not a project', () => {
    expect(bubbleIntro({ bubbleIntro: 'Hi' }).bullets).toBeUndefined()
  })
})

describe('bubbleMessages', () => {
  it('skips inactive records', () => {
    const lines = bubbleMessages([
      work({ id: 'a', active: false, bullets: ['Hidden'] }),
      work({ id: 'b', bullets: ['Visible'] }),
    ])
    expect(lines.map((line) => line.id)).toEqual(['b'])
  })

  it('orders by the order field, not the input order', () => {
    const lines = bubbleMessages([
      work({ id: 'second', order: 2, bullets: ['Two'] }),
      work({ id: 'first', order: 1, bullets: ['One'] }),
    ])
    expect(lines.map((line) => line.id)).toEqual(['first', 'second'])
  })

  it('carries the working-on points, not the description', () => {
    const [line] = bubbleMessages([
      work({ id: 'a', bullets: ['Polishing the UI', 'Fixing bugs'], description: 'Ignored blurb.' }),
    ])
    expect(line.bullets).toEqual(['Polishing the UI', 'Fixing bugs'])
    expect(line.text).toBeUndefined()
  })

  it('falls back to the description when there are no bullets', () => {
    const [line] = bubbleMessages([
      work({ id: 'a', description: '-First thing\n-Second thing' }),
    ])
    expect(line.bullets).toEqual(['First thing', 'Second thing'])
  })

  it('keeps an authored bubbleLine as the spoken text', () => {
    const [line] = bubbleMessages([
      work({ id: 'a', bubbleLine: 'Said out loud.', bullets: ['A point'] }),
    ])
    expect(line.text).toBe('Said out loud.')
    expect(line.bullets).toEqual(['A point'])
  })

  it('treats a whitespace-only bubbleLine as unset', () => {
    const [line] = bubbleMessages([work({ id: 'a', bubbleLine: '   ', bullets: ['A point'] })])
    expect(line.text).toBeUndefined()
  })

  it('carries the project name so the bubble can label each line', () => {
    const [line] = bubbleMessages([work({ id: 'a', title: 'RentRide', bullets: ['A point'] })])
    expect(line.title).toBe('RentRide')
  })

  it('links to the project detail page when a project is attached', () => {
    const [line] = bubbleMessages(
      [work({ id: 'a', projectId: 'p1', bullets: ['A point'] })],
      [project({ id: 'p1', title: 'Handmade by Honey' })],
    )
    expect(line.href).toBe('/projects/handmade-by-honey')
  })

  it('prefers the linked project over a raw link', () => {
    const [line] = bubbleMessages(
      [work({ id: 'a', projectId: 'p1', link: 'https://example.com', bullets: ['A point'] })],
      [project({ id: 'p1', title: 'RentRide' })],
    )
    expect(line.href).toBe('/projects/rentride')
  })

  it('falls back to the raw link when the project is not found', () => {
    const [line] = bubbleMessages(
      [work({ id: 'a', projectId: 'missing', link: 'https://example.com', bullets: ['A'] })],
      [],
    )
    expect(line.href).toBe('https://example.com')
  })

  it('has no href when nothing is linked', () => {
    const [line] = bubbleMessages([work({ id: 'a', bullets: ['A point'] })])
    expect(line.href).toBeUndefined()
  })

  it('gives every project its own href, so links are per project', () => {
    const lines = bubbleMessages(
      [
        work({ id: 'a', projectId: 'p1', bullets: ['A'] }),
        work({ id: 'b', projectId: 'p2', bullets: ['B'] }),
      ],
      [
        project({ id: 'p1', title: 'RentRide' }),
        project({ id: 'p2', title: 'Handmade by Honey' }),
      ],
    )
    expect(lines.map((line) => line.href)).toEqual([
      '/projects/rentride',
      '/projects/handmade-by-honey',
    ])
  })

  it('returns nothing for an empty list', () => {
    expect(bubbleMessages([])).toEqual([])
  })
})

describe('bubbleScript', () => {
  it('puts the greeting first, then the projects', () => {
    const script = bubbleScript({ bubbleIntro: 'Hello.' }, [
      work({ id: 'a', title: 'One', bullets: ['Point one'] }),
      work({ id: 'b', title: 'Two', bullets: ['Point two'] }),
    ])
    expect(script.map((message) => message.title ?? message.text)).toEqual([
      'Hello.',
      'One',
      'Two',
    ])
  })

  it('still returns the greeting when there are no active projects', () => {
    const script = bubbleScript({ bubbleIntro: 'Hello.' }, [work({ id: 'a', active: false })])
    expect(script).toHaveLength(1)
    expect(script[0].role).toBe('owner')
  })

  it('gives every message a unique id so it can be keyed in a list', () => {
    const script = bubbleScript({ bubbleIntro: 'Hello.' }, [
      work({ id: 'a', bullets: ['One'] }),
      work({ id: 'b', bullets: ['Two'] }),
    ])
    const ids = script.map((message) => message.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
