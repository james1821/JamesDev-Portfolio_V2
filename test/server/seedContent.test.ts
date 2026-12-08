import { beforeAll, describe, expect, it, vi } from 'vitest'
import { seedContent } from '../../server/utils/seedContent'

describe('seedContent shape', () => {
  it('satisfies the PortfolioContent contract', () => {
    expect(seedContent.personal).toMatchObject({
      name: expect.any(String),
      title: expect.any(String),
      summary: expect.any(String),
      photo: expect.any(String),
      email: expect.any(String),
      linkedin: expect.any(String),
      github: expect.any(String),
      resume: expect.any(String),
    })
  })

  it('provides non-empty collections so the site renders on a fresh clone', () => {
    for (const collection of ['skills', 'experience', 'projects', 'currentWork', 'certifications'] as const) {
      expect(seedContent[collection].length).toBeGreaterThan(0)
    }
  })

  it('gives every record a unique id and a numeric order', () => {
    for (const collection of ['skills', 'experience', 'projects', 'currentWork', 'certifications'] as const) {
      const records = seedContent[collection]
      const ids = records.map((record) => record.id)

      expect(ids).toHaveLength(new Set(ids).size)
      for (const record of records) {
        expect(typeof record.order).toBe('number')
      }
    }
  })

  it('orders each collection by its order field', () => {
    for (const collection of ['skills', 'experience', 'projects', 'currentWork', 'certifications'] as const) {
      const orders = seedContent[collection].map((record) => record.order)
      const sorted = [...orders].sort((a, b) => a - b)

      expect(orders).toEqual(sorted)
    }
  })

  it('shapes project and current-work flags for the filtering composables', () => {
    expect(seedContent.projects.some((project) => project.featured)).toBe(true)
    expect(seedContent.projects.every((project) => typeof project.featured === 'boolean')).toBe(true)
    expect(seedContent.currentWork.some((work) => work.active)).toBe(true)
    expect(seedContent.currentWork.every((work) => typeof work.active === 'boolean')).toBe(true)
  })

  it('keeps current-work bullets as a list of non-empty strings', () => {
    for (const work of seedContent.currentWork) {
      if (work.bullets === undefined) continue

      expect(Array.isArray(work.bullets)).toBe(true)
      expect(work.bullets.length).toBeGreaterThan(0)
      for (const bullet of work.bullets) {
        expect(typeof bullet).toBe('string')
        expect(bullet.trim()).toBe(bullet)
        expect(bullet.length).toBeGreaterThan(0)
      }
    }
  })
})

describe('/api/seed-data route', () => {
  let seedHandler: () => unknown

  beforeAll(async () => {
    vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
    seedHandler = (await import('../../server/api/seed-data.get')).default
  })

  it('serves the bundled seed content', () => {
    expect(seedHandler()).toBe(seedContent)
  })
})
