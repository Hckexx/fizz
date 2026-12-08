import { b64ToBytes, decryptBytes, deriveKey, exportKey, importKey } from './crypto'

/**
 * The "vault": photos, video, voice message and song are published ENCRYPTED (public/enc/*.bin).
 * This unlocks them in her browser with the password. If there is no public/enc/, the site just runs without a password.
 */
const BASE = import.meta.env.BASE_URL
const CACHE_NAME = 'fizz-media-v1'
const REMEMBER_KEY = 'fizz-vault-key-v1'

interface Meta {
  v: number
  salt: string
  iter: number
}
interface Entry {
  f: string
  t: string
}

let metaPromise: Promise<Meta | null> | null = null
let manifest: Record<string, Entry> | null = null
let key: CryptoKey | null = null

/** fetch + keep a copy in the offline cache (so unlocking works with no internet next time) */
async function fetchSaved(path: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(BASE + path, { cache: 'no-cache' })
    if (!res.ok) return null
    try {
      const c = await caches.open(CACHE_NAME)
      await c.put(BASE + path, res.clone())
    } catch {
      /* cache unavailable: fine */
    }
    return await res.arrayBuffer()
  } catch {
    return null
  }
}

function loadMeta(): Promise<Meta | null> {
  if (!metaPromise) {
    metaPromise = fetchSaved('enc/meta.json').then((buf) => {
      if (!buf) return null
      try {
        const m = JSON.parse(new TextDecoder().decode(buf)) as Meta
        return m && typeof m.salt === 'string' && typeof m.iter === 'number' ? m : null // a dev server answers missing files with html
      } catch {
        return null
      }
    })
  }
  return metaPromise
}

async function openWith(k: CryptoKey): Promise<boolean> {
  const buf = await fetchSaved('enc/manifest.bin')
  if (!buf) return false
  try {
    const plain = await decryptBytes(k, buf)
    manifest = JSON.parse(new TextDecoder().decode(plain)) as Record<string, Entry>
    key = k
    return true
  } catch {
    return false // wrong password (authentication failed)
  }
}

/** 'none' = no password protection in this build, 'locked' = needs her password, 'open' = already unlocked */
export async function vaultStatus(): Promise<'none' | 'locked' | 'open'> {
  if (manifest) return 'open'
  return (await loadMeta()) ? 'locked' : 'none'
}

/** On her own phone the key is remembered, so she only types the password once. */
export async function tryRemembered(): Promise<boolean> {
  try {
    const saved = localStorage.getItem(REMEMBER_KEY)
    if (!saved) return false
    const ok = await openWith(await importKey(saved))
    if (!ok) localStorage.removeItem(REMEMBER_KEY)
    return ok
  } catch {
    return false
  }
}

export async function unlock(password: string): Promise<boolean> {
  const meta = await loadMeta()
  if (!meta) return false
  const k = await deriveKey(password, b64ToBytes(meta.salt), meta.iter)
  const ok = await openWith(k)
  if (ok) {
    try {
      localStorage.setItem(REMEMBER_KEY, await exportKey(k))
    } catch {
      /* private mode: she'll just type it again next time */
    }
  }
  return ok
}

/** Decrypted copy of a file, or null if this file isn't in the vault. `url` is the normal public url. */
export async function vaultBlob(url: string, cache: Cache | null): Promise<Blob | null> {
  if (!manifest || !key) return null
  const rel = url.startsWith(BASE) ? url.slice(BASE.length) : url
  const entry = manifest[rel]
  if (!entry) return null
  try {
    const encUrl = `${BASE}enc/${entry.f}`
    const res = await fetch(encUrl, { cache: 'no-cache' })
    if (!res.ok) return null
    cache?.put(encUrl, res.clone()).catch(() => {})
    const plain = await decryptBytes(key, await res.arrayBuffer())
    return new Blob([plain], { type: entry.t })
  } catch {
    return null
  }
}
