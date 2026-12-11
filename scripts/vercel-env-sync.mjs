/**
 * Pushes the local .env into a Vercel project's environment variables.
 *
 * Why the REST API instead of `vercel env add`: the CLI prompts for a value on
 * stdin, which is awkward to drive from a script, and it does not fail cleanly
 * when a key already exists. The API lets us list first, then create or patch by
 * id, so the whole operation is idempotent.
 *
 * Authentication: uses VERCEL_TOKEN when set, otherwise reads the token the
 * Vercel CLI already stored, so a logged-in CLI is enough.
 *
 * `SITE_URL` is deliberately not synced. It appears in both the server and the
 * public runtimeConfig, so it drives canonical URLs, Open Graph and the
 * sitemap. The local value can easily be a *.vercel.app host while production
 * serves a custom domain, and copying it over would silently rewrite every
 * canonical URL. Set it by hand when a domain changes.
 *
 * Values are read from .env and NEVER printed. Only key names and whether each
 * was created or updated appear in the output. The private key keeps its
 * literal \n escapes, matching firebaseAdmin.ts, which converts them back to
 * real newlines at runtime.
 *
 * Usage:
 *   node scripts/vercel-env-sync.mjs --project-id <id> [--team <slug>] [--targets production] [--dry-run]
 *
 * The project id is preferred over the name because Vercel's env endpoints are
 * inconsistent about which identifier they resolve, and the list response below
 * returns an id. Get it from `vercel project ls` or the dashboard URL. When it
 * is omitted and this directory is linked with `vercel link`, the linked project
 * is used instead.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

const API = 'https://api.vercel.com'

/**
 * Keys the app actually reads, derived from nuxt.config runtimeConfig. Anything
 * else in .env is unused, so it is not synced.
 */
const LIVE_KEYS = [
  'NUXT_PUBLIC_FIREBASE_API_KEY',
  'NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NUXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'NUXT_PUBLIC_FIREBASE_APP_ID',
  'NUXT_PUBLIC_ADMIN_EMAIL',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
]

/** Reads the token the Vercel CLI persisted when it logged in. */
function cliToken() {
  const candidates = [
    join(process.env.APPDATA ?? '', 'com.vercel.cli', 'Data', 'auth.json'),
    join(homedir(), '.vercel', 'auth.json'),
    join(homedir(), '.local', 'share', 'com.vercel.cli', 'auth.json'),
  ]
  for (const path of candidates) {
    if (!existsSync(path)) continue
    try {
      const parsed = JSON.parse(readFileSync(path, 'utf8'))
      if (parsed.token) return parsed.token
    } catch {
      // Fall through to the next candidate.
    }
  }
  return ''
}

function parseDotEnv(path) {
  const out = {}
  const text = readFileSync(path, 'utf8')
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    let value = line.slice(eq + 1).trim()
    // Strip one layer of matching quotes. FIREBASE_PRIVATE_KEY is quoted, and
    // the surrounding quotes must go while the \n escapes stay literal, since
    // firebaseAdmin.ts converts them back to real newlines at runtime.
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    out[key] = value
  }
  return out
}

async function api(token, path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })
  const text = await res.text()
  let body
  try {
    body = text ? JSON.parse(text) : {}
  } catch {
    body = { raw: text }
  }
  if (!res.ok) {
    const message = body?.error?.message ?? body?.message ?? res.statusText
    throw new Error(`${res.status} ${path}: ${message}`)
  }
  return body
}

function argValue(args, name) {
  const i = args.indexOf(name)
  return i === -1 ? undefined : args[i + 1]
}

/** The project this checkout is linked to, if `vercel link` has been run here. */
function linkedProjectId() {
  const path = join(process.cwd(), '.vercel', 'project.json')
  if (!existsSync(path)) return ''
  try {
    return JSON.parse(readFileSync(path, 'utf8')).projectId ?? ''
  } catch {
    return ''
  }
}

async function main() {
  const token = process.env.VERCEL_TOKEN || cliToken()
  if (!token) {
    console.error('Not authenticated. Run `vercel login`, or set VERCEL_TOKEN.')
    process.exit(1)
  }

  const args = process.argv.slice(2)
  // A positional name is still accepted, but the id is what the env endpoints
  // reliably resolve, so it wins when both are supplied.
  const positional = args.find((arg, i) => !arg.startsWith('--') && !args[i - 1]?.startsWith('--'))
  const project = argValue(args, '--project-id') || linkedProjectId() || positional
  if (!project) {
    console.error('No Vercel project. Pass --project-id <id>, or run `vercel link` in this directory.')
    process.exit(1)
  }

  const team = argValue(args, '--team')
  const targets = (argValue(args, '--targets') ?? 'production').split(',').map((t) => t.trim()).filter(Boolean)
  const dryRun = args.includes('--dry-run')

  const local = parseDotEnv('.env')
  // Team scoping travels in the query string only. Sending it in the body as
  // teamId is rejected or ignored by these endpoints.
  const teamQuery = team ? `?slug=${encodeURIComponent(team)}` : ''

  console.log(`Project: ${project}`)
  if (team) console.log(`Team: ${team}`)
  console.log(`Targets: ${targets.join(', ')}${dryRun ? '  (dry run)' : ''}`)

  // Existing variables, so each key becomes a create or an update rather than a
  // duplicate. Vercel stores one entry per key per target, hence key@target.
  const existing = await api(
    token,
    `/v9/projects/${encodeURIComponent(project)}/env${teamQuery}`,
  )
  const byKey = new Map()
  for (const entry of existing.envs ?? []) {
    for (const target of entry.target ?? []) {
      byKey.set(`${entry.key}@${target}`, entry)
    }
  }
  console.log(`Found ${existing.envs?.length ?? 0} existing variable entries.\n`)

  let created = 0
  let updated = 0
  let skipped = 0

  for (const key of LIVE_KEYS) {
    const value = local[key]
    if (value === undefined || value === '') {
      console.log(`  skip   ${key}: not set locally`)
      skipped += 1
      continue
    }

    for (const target of targets) {
      const prior = byKey.get(`${key}@${target}`)
      if (dryRun) {
        console.log(`  ${prior ? 'update' : 'create'} ${key} (${target})`)
        continue
      }
      if (prior) {
        await api(token, `/v9/projects/${encodeURIComponent(project)}/env/${prior.id}${teamQuery}`, {
          method: 'PATCH',
          body: JSON.stringify({ value, target: [target] }),
        })
        console.log(`  update ${key} (${target})`)
        updated += 1
      } else {
        await api(token, `/v10/projects/${encodeURIComponent(project)}/env${teamQuery}`, {
          method: 'POST',
          body: JSON.stringify({ key, value, type: 'encrypted', target: [target] }),
        })
        console.log(`  create ${key} (${target})`)
        created += 1
      }
    }
  }

  if (dryRun) {
    console.log('\nDry run complete. Nothing was written.')
    return
  }

  console.log(`\nDone. created=${created} updated=${updated} skipped=${skipped}`)
  console.log('Redeploy for the new values to take effect.')
}

main().catch((error) => {
  console.error(`\nFailed: ${error.message}`)
  process.exit(1)
})
