import { describe, expect, it } from 'vitest'
import { externalUrl, isRepoUrl } from '../../shared/link'

describe('externalUrl', () => {
  it('leaves an https URL untouched', () => {
    expect(externalUrl('https://example.com/app')).toBe('https://example.com/app')
  })

  it('leaves an http URL untouched', () => {
    expect(externalUrl('http://localhost:3000')).toBe('http://localhost:3000')
  })

  it('adds https to a bare host', () => {
    expect(externalUrl('myapp.vercel.app')).toBe('https://myapp.vercel.app')
  })

  it('adds https to a bare host with a path', () => {
    expect(externalUrl('github.com/me/repo')).toBe('https://github.com/me/repo')
  })

  it('does not double up when the user typed leading slashes', () => {
    expect(externalUrl('/myapp.vercel.app')).toBe('https://myapp.vercel.app')
  })

  it('keeps protocol-relative URLs as written', () => {
    expect(externalUrl('//cdn.example.com')).toBe('//cdn.example.com')
  })

  it('keeps a mailto link as written', () => {
    expect(externalUrl('mailto:me@example.com')).toBe('mailto:me@example.com')
  })

  it('trims surrounding whitespace', () => {
    expect(externalUrl('  https://example.com  ')).toBe('https://example.com')
  })

  it('returns an empty string for blank input', () => {
    expect(externalUrl('')).toBe('')
    expect(externalUrl('   ')).toBe('')
  })

  it('returns an empty string for null and undefined', () => {
    expect(externalUrl(null)).toBe('')
    expect(externalUrl(undefined)).toBe('')
  })
})

describe('isRepoUrl', () => {
  it('recognises a github URL', () => {
    expect(isRepoUrl('https://github.com/me/repo')).toBe(true)
  })

  it('recognises a github URL typed without a scheme', () => {
    expect(isRepoUrl('github.com/me/repo')).toBe(true)
  })

  it('rejects a non-github host', () => {
    expect(isRepoUrl('https://gitlab.com/me/repo')).toBe(false)
  })

  it('rejects a host that merely looks similar', () => {
    expect(isRepoUrl('https://notgithub.com/me/repo')).toBe(false)
  })

  it('rejects blank input', () => {
    expect(isRepoUrl('')).toBe(false)
  })
})
