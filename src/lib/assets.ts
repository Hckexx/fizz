import { MOMENTS, MUSIC_FILE, musicUrl, photoUrl } from '../content'
import { EXTRA_PAGES, VOICE_FILE, voiceUrl } from '../content2'
import { vaultBlob } from './vault'

/**
 * Preloads every photo / video / song into memory (as blob URLs) and saves a copy
 * in the browser cache, so the site keeps working even if the connection drops.
 */

const blobUrls = new Map<string, string>()

/** Use this instead of the raw URL: returns the in-memory copy when we have one. */
export const resolveAsset = (url: string) => blobUrls.get(url) ?? url

export function assetList(): string[] {
  const list: string[] = []
  for (const m of MOMENTS) {
    list.push(photoUrl(m.photo))
    if (m.video) list.push(photoUrl(m.video))
  }
  if (MUSIC_FILE) list.push(musicUrl(MUSIC_FILE))
  if (EXTRA_PAGES.voice && VOICE_FILE) list.push(voiceUrl(VOICE_FILE))
  return [...new Set(list)]
}

// ---- tiny progress store ----
let progress = 0
let promise: Promise<void> | null = null
const listeners = new Set<(p: number) => void>()
const setProgress = (p: number) => {
  progress = p
  listeners.forEach((l) => l(p))
}
export const getPreloadProgress = () => progress
export function onPreloadProgress(fn: (p: number) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

const CACHE_NAME = 'fizz-media-v1'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Locked (encrypted) copy first; otherwise the normal public file. */
async function fetchBlob(url: string, cache: Cache | null): Promise<Blob | null> {
  const locked = await vaultBlob(url, cache)
  if (locked) return locked
  // no-cache = always revalidate when online (so new photos show up), fall back to the saved copy offline
  const res = await fetch(url, { cache: 'no-cache' })
  if (!res.ok) return null
  cache?.put(url, res.clone()).catch(() => {})
  const blob = await res.blob()
  // a dev server answers missing files with an html page; ignore those
  return blob.type.startsWith('text/') ? null : blob
}

async function loadOne(url: string, cache: Cache | null) {
  try {
    const blob = await fetchBlob(url, cache)
    if (!blob) return
    const objectUrl = URL.createObjectURL(blob)
    blobUrls.set(url, objectUrl)
    if (blob.type.startsWith('image/')) {
      const img = new Image()
      img.src = objectUrl
      await img.decode().catch(() => {})
    }
  } catch {
    /* offline or missing file: skip, never block the experience */
  }
}

async function loadFonts() {
  if (!('fonts' in document)) return
  const wanted = [
    "italic 300 1em 'Cormorant Garamond'",
    "italic 400 1em 'Cormorant Garamond'",
    "400 1em 'Caveat'",
    "300 1em 'Inter'",
  ]
  await Promise.race([
    Promise.all(wanted.map((f) => document.fonts.load(f).catch(() => []))),
    sleep(8000),
  ])
}

/** Saves the app itself (html, js, css, fonts) so a reload works with no internet. */
async function sealOffline(cache: Cache | null) {
  if (!cache) return
  const urls = new Set<string>([location.href.split('#')[0]])
  for (const e of performance.getEntriesByType('resource')) {
    const u = e.name
    if (/\.(js|css|woff2?|ttf|svg|png|ico|webmanifest)(\?|$)/.test(u) || u.includes('fonts.googleapis.com')) urls.add(u)
  }
  document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]').forEach((l) => urls.add(l.href))
  document.querySelectorAll<HTMLScriptElement>('script[src]').forEach((s) => urls.add(s.src))
  await Promise.all(
    [...urls].map(async (u) => {
      try {
        const res = await fetch(u, { cache: 'no-cache' })
        if (res.ok) await cache.put(u, res)
      } catch {
        /* ignore */
      }
    }),
  )
}

/** Safe to call more than once (React StrictMode runs effects twice in dev). */
export function startPreload(urls: string[] = assetList()): Promise<void> {
  if (promise) return promise
  promise = (async () => {
    let cache: Cache | null = null
    try {
      cache = 'caches' in window ? await caches.open(CACHE_NAME) : null
    } catch {
      cache = null
    }
    const total = urls.length + 1
    let done = 0
    const tick = () => setProgress(++done / total)
    setProgress(0)
    await Promise.all([
      ...urls.map((u) => loadOne(u, cache).finally(tick)),
      loadFonts().then(() => sealOffline(cache)).finally(tick),
    ])
    setProgress(1)
  })()
  return promise
}
