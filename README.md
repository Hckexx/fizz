# For Fizz 💌

A birthday website. Vite + React + TypeScript + Tailwind + Framer Motion.

## Commands

```bash
npm install        # once
npm run dev        # http://localhost:3000/fizz/   (also reachable on your phone via the "Network" URL it prints)
npm run lint       # eslint
npm run build      # type-check + production build
npm run deploy     # build + publish to GitHub Pages
```

## Where things live

| File | What |
|---|---|
| `src/config.ts` | Name, birthday date, letter text — edit these first |
| `src/components/Gate.tsx` | Countdown page + envelope (chapter 0) |
| `src/components/Envelope.tsx/.css` | The envelope opening animation (pure CSS, driven by `data-stage`) |
| `src/components/LetterReader.tsx/.css` | The full letter that appears after the envelope opens |
| `src/scenes/Story.tsx` | Placeholder for chapter one |

## Adding your content
1. Drop photos into `media/photos/` (resize to ~1200px on the long side first). Song → `media/music/`, voice/video message → `media/voice/`. (`media/` is never uploaded; see "Keeping her photos private".)
2. Edit `src/content.ts`: prologue lines, and one entry per photo (file name, date, title, caption).
3. Edit the letter in `src/config.ts`.

## Music, videos, loading screen, offline
- **Song:** put it in `media/music/` and set `MUSIC_FILE` in `src/content.ts` (mp3 or m4a). It starts when she taps the envelope. No file = no music, nothing breaks.
- **Videos:** add `video: 'clip.mp4'` to a moment (file in `media/photos/`). Keep clips short (under ~10s, a few MB). They play muted and looping inside the polaroid.
- **Loading screen:** `LOAD_SECONDS_FIRST` / `LOAD_SECONDS_REPEAT` in `src/config.ts`. It waits for the timer AND for every photo/video/song to be saved on the device.
- **Offline:** after the first full load, a service worker (`public/sw.js`) lets the site open with no internet. It only runs on the real https site or `npm run build && npm run preview`, not in `npm run dev`.
- **Dev shortcuts:** add `?fast` to the URL to skip the long loading screen, and `?scene=reasons` (gate, prologue, story, reasons, soon) to jump to a chapter.

## The full journey
password lock → loader (30s, first visit) → gate (countdown + envelope) → prologue → our story → reasons → letter → make a wish → finale (+ secret note, replay)

All the words live in `src/content.ts` (and the short gate letter + dates in `src/config.ts`):
- `LETTER_FULL` the long letter that writes itself (~150–250 words is about 1.5–2 minutes), `LETTER_NEXT` its button
- `CANDLES` number of candles (e.g. her age, up to ~9 looks best), `WISH_*` wish texts
- `FINALE_TITLE`, `FINALE_LINES`, `FINALE_SECRET*` the finale and the hidden "one more thing…" note

## Birthday lock
`LOCK_UNTIL_BIRTHDAY` in `src/config.ts` (default `true`): until `TARGET` (Dec 9, 00:00 on HER device's clock) the envelope shakes and says "not yet". Add `?preview` to any URL to bypass the lock for testing. Set it to `false` to let her open it any time.

## Keeping her photos private (password + encryption)
GitHub Pages is public: anyone with the link could open `/photos/...` directly. So the photos, song and video are **encrypted** before they are published, and only her password opens them. No server or Supabase needed.

1. Put your REAL photos/song/video in `media/` (not in `public/`). Never commit `media/` (it is git-ignored).
2. Run `npm run encrypt` and type the password twice. This writes scrambled `.bin` files into `public/enc/`.
3. `npm run build` then `npm run deploy`. The build refuses to run if a plain photo/video/song is left in `public/`.
4. On Dec 9 give her the link and the password. She types it once; her phone remembers it and it works offline after that.

Password tips: 2-3 words only she would know, e.g. `our first coffee 14 jan`. Capitals, spaces and punctuation are ignored when she types it. Avoid her birthday or anything guessable: a short password can be cracked offline. Set the hint shown on the lock screen with `PASSWORD_HINT` / `LOCK_TITLE` in `src/config.ts`.

Good to know:
- Captions, the letter and reasons are in the site code, so they are NOT encrypted (only media is). Keep the most private words for the voice/video message.
- Do not commit originals to the repo, ever. If you already did, create a FRESH repo for the deploy (git history keeps old files).
- Changed a photo or the password? Run `npm run encrypt` again, rebuild, redeploy.
- Don't open the link on her phone (or enter the password there) before Dec 9.
- `FIZZ_ALLOW_PUBLIC=1` skips the build guard if you truly want public media. With no `public/enc`, the site has no lock screen.

## Testing shortcuts (add to the URL)
- `?fast` skips the long loading screen
- `?preview` bypasses the birthday lock
- `?scene=letter` jumps to a chapter: gate, prologue, story, reasons, letter, wish, finale
- combine them: `http://localhost:3000/fizz/?fast&preview&scene=wish`

## Launch checklist
1. `REPO_NAME` in `vite.config.ts` must equal your GitHub repo name.
2. Replace all placeholder photos/captions/reasons/letter/finale text (and the three extra pages in `src/content2.ts`). Delete unused `public/photos/placeholder-*.svg`.
   Then do the `npm run encrypt` steps above.
3. `npm run build` (must pass with no errors), then `npm run deploy`.
4. GitHub repo → Settings → Pages → Source: `gh-pages` branch. Wait a minute, then open `https://<your-username>.github.io/<repo>/`.
5. Open the live link ONCE on your own phone on mobile data (not wifi) with `?preview`, go through everything, then turn on airplane mode and reload: it should still open.
6. Don't open the real link (without `?preview`) on HER phone before Dec 9, so the first-visit loading screen is hers.
7. Phone volume up, silent switch off (iPhone), and allow the microphone when asked during the wish (tapping the flames works too).
