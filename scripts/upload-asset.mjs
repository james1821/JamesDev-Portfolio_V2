#!/usr/bin/env node
/**
 * Upload local files to Cloudinary using the same signing rules as
 * /api/upload/sign. Useful for bulk-importing existing screenshots, which
 * would otherwise need to be uploaded one at a time through the dashboard.
 *
 * Usage:
 *   node scripts/upload-asset.mjs <file> [file...] [--folder=portfolio/images]
 *
 * Reads CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET from
 * the environment or the project .env. The secret is never printed.
 */
import { createHash } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'
import { basename, extname, resolve } from 'node:path'

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'])
const RAW_EXT = new Set(['.pdf'])

async function loadEnv() {
  const env = { ...process.env }
  try {
    const contents = await readFile(resolve('.env'), 'utf8')
    for (const line of contents.split('\n')) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (!match) continue
      const [, key, rawValue] = match
      if (!key || rawValue === undefined) continue
      if (env[key]) continue // real environment wins
      env[key] = rawValue.replace(/^["']|["']$/g, '')
    }
  } catch {
    // No .env file: rely on the process environment.
  }
  return env
}

function signParams(params, secret) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&')
  return createHash('sha1').update(`${toSign}${secret}`).digest('hex')
}

function slugify(filename) {
  return filename
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'asset'
}

async function uploadOne(file, env, folder) {
  const absolute = resolve(file)
  const info = await stat(absolute)
  if (!info.isFile()) throw new Error(`${file} is not a file`)

  const ext = extname(absolute).toLowerCase()
  const resourceType = IMAGE_EXT.has(ext) ? 'image' : RAW_EXT.has(ext) ? 'raw' : null
  if (!resourceType) throw new Error(`${file}: unsupported type ${ext || '(none)'}`)

  const timestamp = Math.floor(Date.now() / 1000)
  const publicId = `${timestamp}-${slugify(basename(absolute))}`
  // Every parameter sent to Cloudinary except file/api_key/signature must be
  // signed: public_id included, or Cloudinary rejects the request.
  const signature = signParams(
    { timestamp: String(timestamp), folder, public_id: publicId },
    env.CLOUDINARY_API_SECRET,
  )

  const form = new FormData()
  form.append('file', new Blob([await readFile(absolute)]), basename(absolute))
  form.append('api_key', env.CLOUDINARY_API_KEY)
  form.append('timestamp', String(timestamp))
  form.append('folder', folder)
  form.append('signature', signature)
  form.append('public_id', publicId)

  const endpoint = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`
  const response = await fetch(endpoint, { method: 'POST', body: form })
  const body = await response.json().catch(() => ({}))

  if (!response.ok || !body.secure_url) {
    throw new Error(body?.error?.message ?? `upload failed with HTTP ${response.status}`)
  }
  return { file, url: body.secure_url, bytes: info.size }
}

const args = process.argv.slice(2)
const folderArg = args.find((a) => a.startsWith('--folder='))
const folder = folderArg ? folderArg.split('=')[1] : 'portfolio/images'
const files = args.filter((a) => !a.startsWith('--'))

if (!files.length) {
  console.error('Usage: node scripts/upload-asset.mjs <file> [file...] [--folder=portfolio/images]')
  process.exit(1)
}

const env = await loadEnv()
const missing = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
  .filter((key) => !env[key])
if (missing.length) {
  console.error(`Missing ${missing.join(', ')}. Add them to .env or the environment.`)
  process.exit(1)
}

let failures = 0
for (const file of files) {
  try {
    const result = await uploadOne(file, env, folder)
    console.log(`${result.file}\n  ${result.url}`)
  } catch (error) {
    failures += 1
    console.error(`${file}\n  ERROR: ${error.message}`)
  }
}

if (failures) process.exit(1)
