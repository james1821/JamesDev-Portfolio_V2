#!/usr/bin/env node
/**
 * Repoints image fields in Firestore from ImgBB to the Cloudinary copies
 * uploaded earlier.
 *
 * Safety:
 *  - Writes a full backup of the previous values to disk before each update.
 *  - Only touches the specific document + field paths in cloudinary-changes.mjs.
 *  - Re-reads every document afterwards; Firestore is the source of truth.
 *
 * Usage: node scripts/migrate-to-cloudinary.mjs <backup-dir>
 */
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { cert, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { CHANGES } from './cloudinary-changes.mjs'

const OUT = process.argv[2] ?? '.'

async function loadEnv() {
  const env = { ...process.env }
  const contents = await readFile(resolve('.env'), 'utf8')
  for (const line of contents.split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!m) continue
    const [, key, raw] = m
    if (!key || raw === undefined || env[key]) continue
    env[key] = raw.replace(/^["']|["']$/g, '')
  }
  return env
}

const env = await loadEnv()
const app = initializeApp({
  credential: cert({
    projectId: env.FIREBASE_PROJECT_ID || env.NUXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  }),
})
const db = getFirestore(app)

// 1. Back up everything we are about to touch.
const backup = {}
for (const [path, fields] of Object.entries(CHANGES)) {
  const snap = await db.doc(path).get()
  if (!snap.exists) {
    console.error(`MISSING document: ${path}`)
    process.exit(1)
  }
  const data = snap.data()
  backup[path] = {}
  for (const field of Object.keys(fields)) {
    backup[path][field] = data[field] ?? null
  }
}

const backupFile = resolve(OUT, 'firestore-image-backup.json')
await writeFile(backupFile, JSON.stringify(backup, null, 2))
console.log(`Backup of previous values: ${backupFile}\n`)

// 2. Apply the updates.
let updated = 0
for (const [path, fields] of Object.entries(CHANGES)) {
  try {
    await db.doc(path).update(fields)
    updated += 1
    console.log(`updated ${path}`)
  } catch (error) {
    console.error(`FAILED ${path}: ${error.message}`)
  }
}

// 3. Read back and verify.
console.log('\n--- verification (read back from Firestore) ---')
let ok = 0
let bad = 0
for (const [path, fields] of Object.entries(CHANGES)) {
  const data = (await db.doc(path).get()).data() ?? {}
  for (const [field, expected] of Object.entries(fields)) {
    if (data[field] === expected) {
      ok += 1
    } else {
      bad += 1
      console.log(`MISMATCH ${path}.${field}\n  expected ${expected}\n  actual   ${data[field]}`)
    }
  }
}

console.log(`\nDocs updated: ${updated} | fields verified ${ok} ok, ${bad} mismatched`)
process.exit(bad ? 1 : 0)
