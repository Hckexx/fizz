// Locks everything in media/ with a password and writes the locked copies to public/enc/.
// Usage:  npm run encrypt        (it asks for the password)
//         FIZZ_PASSWORD="..." npm run encrypt
// Spaces, capitals and punctuation in the password don't matter ("Our First-Coffee 14 Jan" == "ourfirstcoffee14jan").
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i > -1 ? process.argv[i + 1] : fallback
}
const IN = resolve(arg('--in', 'media'))
const OUT = resolve(arg('--out', 'public/enc'))
const ITER = 200000

const MIME = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif',
  '.avif': 'image/avif', '.heic': 'image/heic', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
}
const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '') // must match src/lib/crypto.ts

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || /^readme/i.test(name)) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...walk(p))
    else out.push(p)
  }
  return out
}

if (!existsSync(IN)) {
  console.error(`\n✗ Folder not found: ${IN}\n  Create it and put your photos in media/photos, the song in media/music, your message in media/voice.\n`)
  process.exit(1)
}
const files = walk(IN)
if (files.length === 0) {
  console.error(`\n✗ ${IN} is empty. Put your real photos / song / message there first.\n`)
  process.exit(1)
}

let password = process.env.FIZZ_PASSWORD
if (!password) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  console.log('\nChoose the password she will type to open the site.')
  console.log('Capitals, spaces and punctuation are ignored. Use something only she would know, ideally 2-3 words (typing is visible).\n')
  password = await rl.question('Password: ')
  const again = await rl.question('Type it again: ')
  rl.close()
  if (password !== again) {
    console.error('\n✗ The two passwords did not match. Nothing was written.\n')
    process.exit(1)
  }
}
const norm = normalize(password)
if (norm.length < 6) {
  console.error('\n✗ Too short. Use at least 6 letters/numbers (after ignoring spaces and punctuation).\n')
  process.exit(1)
}

const salt = randomBytes(16)
const key = pbkdf2Sync(norm, salt, ITER, 32, 'sha256')
const seal = (buf) => {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key, iv)
  const body = Buffer.concat([c.update(buf), c.final()])
  return Buffer.concat([iv, body, c.getAuthTag()]) // iv | ciphertext | tag  (what WebCrypto expects)
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

const manifest = {}
let bytes = 0
for (const f of files) {
  const rel = relative(IN, f).split('\\').join('/')
  const ext = extname(f).toLowerCase()
  if (!MIME[ext]) console.warn(`  ! unknown file type, treating as binary: ${rel}`)
  const name = randomBytes(8).toString('hex') + '.bin'
  writeFileSync(join(OUT, name), seal(readFileSync(f)))
  manifest[rel] = { f: name, t: MIME[ext] ?? 'application/octet-stream' }
  bytes += statSync(f).size
  console.log(`  locked  ${rel}`)
}
writeFileSync(join(OUT, 'manifest.bin'), seal(Buffer.from(JSON.stringify(manifest))))
writeFileSync(join(OUT, 'meta.json'), JSON.stringify({ v: 1, salt: salt.toString('base64'), iter: ITER }))

console.log(`\n✓ Locked ${files.length} files (${(bytes / 1048576).toFixed(1)} MB) into ${relative(process.cwd(), OUT) || OUT}`)
console.log('  Only public/enc/ gets published. Your originals stay in media/ (never uploaded).')
console.log('  Run this again any time you add or change a file (use the SAME password).\n')
