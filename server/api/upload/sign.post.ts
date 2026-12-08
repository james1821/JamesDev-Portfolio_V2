import { createHash } from 'node:crypto'
import { useAdminAuth } from '../../utils/firebaseAdmin'

interface SignPayload {
  /** Cloudinary folder to place the asset in, e.g. "portfolio/projects". */
  folder?: string
  /** Original filename, used to build a readable public id. */
  name?: string
}

// Cloudinary requires parameters to be signed in alphabetical order as a
// single delimited string, then hashed with the API secret.
function signParams(params: Record<string, string>, secret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&')
  return createHash('sha1').update(`${toSign}${secret}`).digest('hex')
}

/**
 * Mints a short-lived signature so the browser can upload straight to
 * Cloudinary. The image bytes never touch this server — only the signature
 * does, which is what keeps uploads off the server's bandwidth and memory.
 *
 * Only the signed-in admin may request one, mirroring the Firebase Storage
 * rules this replaces.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const cloudName = config.cloudinaryCloudName
  const apiKey = config.cloudinaryApiKey
  const apiSecret = config.cloudinaryApiSecret

  if (!cloudName || !apiKey || !apiSecret) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Cloudinary is not configured.',
    })
  }

  const auth = useAdminAuth()
  if (!auth) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Server credentials are missing, so uploads cannot be authorised.',
    })
  }

  const token = getHeader(event, 'authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Sign in to upload.' })
  }

  let email: string | undefined
  try {
    const decoded = await auth.verifyIdToken(token)
    email = decoded.email
  } catch {
    throw createError({ statusCode: 401, statusMessage: 'Your session expired. Sign in again.' })
  }

  const adminEmail = config.public.adminEmail
  if (!email || !adminEmail || email.toLowerCase() !== adminEmail.toLowerCase()) {
    throw createError({ statusCode: 403, statusMessage: 'This account cannot upload.' })
  }

  const body = await readBody<SignPayload>(event).catch(() => ({}) as SignPayload)
  const folder = sanitiseFolder(body?.folder)

  // Every parameter sent to Cloudinary except `file`, `api_key` and
  // `signature` must be signed — including public_id. Generating it here keeps
  // the client from having to reproduce these rules.
  const timestamp = Math.floor(Date.now() / 1000)
  const publicId = `${timestamp}-${slugify(body?.name ?? 'asset')}`
  const params: Record<string, string> = {
    timestamp: String(timestamp),
    folder,
    public_id: publicId,
  }
  const signature = signParams(params, apiSecret)

  return { cloudName, apiKey, timestamp, folder, publicId, signature }
})

function slugify(value: string): string {
  return value
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'asset'
}

/** Keeps uploads inside a predictable tree and prevents path traversal. */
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
