import { useSyncExternalStore } from 'react'
import { MUSIC_FILE, musicUrl } from '../content'
import { resolveAsset } from './assets'

interface MusicState {
  playing: boolean // music has started (and the file is usable)
  muted: boolean
}

const TARGET_VOLUME = 0.7
let state: MusicState = { playing: false, muted: false }
let audio: HTMLAudioElement | null = null
let fade = 0
let pausedByTab = false
const listeners = new Set<() => void>()

function set(patch: Partial<MusicState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

function fadeTo(volume: number, ms: number) {
  if (!audio) return
  window.clearInterval(fade)
  const from = audio.volume
  const t0 = performance.now()
  fade = window.setInterval(() => {
    if (!audio) return
    const k = Math.min(1, (performance.now() - t0) / ms)
    audio.volume = from + (volume - from) * k
    if (k >= 1) window.clearInterval(fade)
  }, 50)
}

/** Call from a tap handler (browsers only allow sound after a tap). Safe to call repeatedly. */
export async function startMusic() {
  if (!MUSIC_FILE || audio) return
  audio = new Audio(resolveAsset(musicUrl(MUSIC_FILE)))
  audio.loop = true
  audio.volume = 0
  try {
    await audio.play()
    set({ playing: true })
    fadeTo(TARGET_VOLUME, 3500)
  } catch (error) {
    console.warn('[Fizz music] Could not start playback. Check the music file path and browser playback permissions.', error)
    audio = null // file missing or blocked: just stay silent
  }
}

/** Gently raise or lower the song (e.g. quieter while reading the letter, bigger at the finale). */
export function setMusicVolume(volume: number, ms = 2000) {
  fadeTo(volume, ms)
}

export function toggleMute() {
  if (!audio) return
  audio.muted = !audio.muted
  set({ muted: audio.muted })
}

// pause when she switches tabs / locks the phone, resume when she returns
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!audio) return
    if (document.hidden) {
      pausedByTab = !audio.paused
      audio.pause()
    } else if (pausedByTab) {
      pausedByTab = false
      audio.play().catch(() => {})
    }
  })
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
export const useMusic = () => useSyncExternalStore(subscribe, () => state)
