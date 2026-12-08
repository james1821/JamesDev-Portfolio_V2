import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'

/**
 * Mirrors the signing routine in server/api/upload/sign.post.ts. Cloudinary
 * rejects an upload whose signature doesn't match these exact rules, so the
 * ordering and delimiter behaviour is worth pinning down.
 */
function signParams(params: Record<string, string>, secret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&')
  return createHash('sha1').update(`${toSign}${secret}`).digest('hex')
}

describe('cloudinary signature', () => {
  it('sorts parameters alphabetically before hashing', () => {
    const a = signParams({ timestamp: '1700000000', folder: 'portfolio/images' }, 'secret')
    const b = signParams({ folder: 'portfolio/images', timestamp: '1700000000' }, 'secret')

    expect(a).toBe(b)
  })

  it('appends the secret without a delimiter', () => {
    const params = { folder: 'a', timestamp: '1' }
    const expected = createHash('sha1').update('folder=a&timestamp=1secret').digest('hex')

    expect(signParams(params, 'secret')).toBe(expected)
  })

  it('changes when any signed parameter changes', () => {
    const base = signParams({ folder: 'a', timestamp: '1' }, 'secret')
    const otherFolder = signParams({ folder: 'b', timestamp: '1' }, 'secret')
    const otherTime = signParams({ folder: 'a', timestamp: '2' }, 'secret')

    expect(otherFolder).not.toBe(base)
    expect(otherTime).not.toBe(base)
  })

  it('changes when the secret changes', () => {
    const a = signParams({ folder: 'a', timestamp: '1' }, 'secret-one')
    const b = signParams({ folder: 'a', timestamp: '1' }, 'secret-two')

    expect(a).not.toBe(b)
  })

  it('produces a 40-character hex digest', () => {
    expect(signParams({ folder: 'a', timestamp: '1' }, 's')).toMatch(/^[a-f0-9]{40}$/)
  })

  it('includes public_id, which Cloudinary requires to be signed', () => {
    // Regression: public_id was sent but left out of the signature, so
    // Cloudinary rejected every upload with "Invalid Signature".
    const withId = signParams(
      { folder: 'a', timestamp: '1', public_id: '123-photo' },
      'secret',
    )
    const withoutId = signParams({ folder: 'a', timestamp: '1' }, 'secret')

    expect(withId).not.toBe(withoutId)
    expect(withId).toBe(
      createHash('sha1').update('folder=a&public_id=123-photo&timestamp=1secret').digest('hex'),
    )
  })
})

/**
 * Folder sanitising is the other half of the trust boundary: the folder is
 * signed and sent to Cloudinary, so it must not contain traversal or anything
 * that would escape the intended tree.
 */
function sanitiseFolder(folder: string | undefined): string {
  const fallback = 'portfolio/uploads'
  if (!folder) return fallback

  const cleaned = folder
    .trim()
    .replace(/\\/g, '/')
    .replace(/\.\./g, '')
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/^\/+|\/+$/g, '')
    .slice(0, 120)

  return cleaned || fallback
}

describe('upload folder sanitising', () => {
  it('keeps a normal nested folder', () => {
    expect(sanitiseFolder('portfolio/images')).toBe('portfolio/images')
  })

  it('strips parent-directory traversal', () => {
    // The .. segments are removed outright, so no path can climb out of the
    // intended tree. What remains is a literal, harmless Cloudinary folder name.
    expect(sanitiseFolder('../../etc/passwd')).toBe('etc/passwd')
    expect(sanitiseFolder('../../etc/passwd')).not.toContain('..')
  })

  it('removes leading and trailing slashes', () => {
    expect(sanitiseFolder('/portfolio/images/')).toBe('portfolio/images')
  })

  it('normalises backslashes to forward slashes', () => {
    expect(sanitiseFolder('portfolio\\images')).toBe('portfolio/images')
  })

  it('drops characters that are not safe in a path', () => {
    expect(sanitiseFolder('portfolio/ima ges?x=1')).toBe('portfolio/imagesx1')
  })

  it('falls back when given nothing usable', () => {
    expect(sanitiseFolder(undefined)).toBe('portfolio/uploads')
    expect(sanitiseFolder('')).toBe('portfolio/uploads')
    expect(sanitiseFolder('...')).toBe('portfolio/uploads')
    expect(sanitiseFolder('///')).toBe('portfolio/uploads')
  })

  it('caps the folder length', () => {
    expect(sanitiseFolder('a'.repeat(500)).length).toBe(120)
  })
})
