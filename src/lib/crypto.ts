// Small helpers around the browser's built-in WebCrypto. Nothing leaves the device.

/** Capitals, spaces and punctuation don't matter. Must match scripts/encrypt-media.mjs */
export const normalizePassword = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

export function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export function bytesToB64(bytes: ArrayBuffer): string {
  let s = ''
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b)
  return btoa(s)
}

export async function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const raw = new TextEncoder().encode(normalizePassword(password))
  const base = await crypto.subtle.importKey('raw', raw as BufferSource, 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    true, // extractable, so the key can be remembered on her own phone
    ['decrypt'],
  )
}

export const exportKey = async (key: CryptoKey) => bytesToB64(await crypto.subtle.exportKey('raw', key))

export const importKey = (b64: string) =>
  crypto.subtle.importKey('raw', b64ToBytes(b64) as BufferSource, { name: 'AES-GCM' }, false, ['decrypt'])

/** data = iv (12 bytes) | ciphertext | tag. Throws if the key is wrong or the data was changed. */
export function decryptBytes(key: CryptoKey, data: ArrayBuffer): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12))
}
