// Runs automatically before `npm run build` / `npm run deploy`.
// Stops you from accidentally publishing your real photos, video or song unlocked.
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const MEDIA = /\.(jpe?g|png|webp|gif|avif|heic|mp4|m4v|mov|webm|mp3|m4a|aac|wav|ogg)$/i // (svg is fine: placeholders/icons)
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n)
  return statSync(p).isDirectory() ? (n === 'enc' ? [] : walk(p)) : [p]
})

const leaks = existsSync('public') ? walk('public').filter((p) => MEDIA.test(p)) : []
if (leaks.length && process.env.FIZZ_ALLOW_PUBLIC !== '1') {
  console.error('\n✗ STOP: these files are in public/ and would be published for ANYONE to download:\n')
  leaks.forEach((p) => console.error('    ' + relative('.', p)))
  console.error(`
  To keep her photos private:
    1. Move them into media/  (media/photos, media/music, media/voice)
    2. Run:  npm run encrypt   (choose her password)
    3. Run the build / deploy again
  If you really do want them public, run once with  FIZZ_ALLOW_PUBLIC=1  in front of the command.
`)
  process.exit(1)
}
if (!existsSync('public/enc/meta.json')) {
  console.warn('\n! Note: no public/enc/ found, so the site will have NO password and no locked media. Run `npm run encrypt` if you want her photos protected.\n')
}
