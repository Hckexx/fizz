// Everything you'll want to tweak lives here.

export const NAME = 'Bebeeee'

// Birthday: month is 0-indexed (11 = December)
export const TARGET = new Date(2026, 11, 9, 0, 0, 0)
// The day the countdown "started" (drives the progress bar)
export const START = new Date(2026, 10, 8, 0, 0, 0)

export const SUBTITLE_WAITING = 'Something is waiting for you'
export const SUBTITLE_TODAY = 'Today is your day'

export const LETTER = {
  greeting: 'Zuzuuuu,',
  paragraphs: [
    "This little countdown isn't really about a date. It's about you.",
    'Somewhere along the way, you became someone very special to me.And i never want to lose you mere bebe. You are my everything, my heart, my soul, and the reason I wake up with a smile every day.',
    "And now its finally December 9th your day, my bebe's day I love you soo much zuzuuu— for your smile, your presence, and that moment I've been looking forward to.",
    'So its time you can open it and yeah smile karoooo your smile really looks good on you!! I love you soo much mere fizzyyyy :)',
  ],
  signoff: '— always, Mimoooo',
  seal: 'sealed · dec 09',
}

// ---- loading screen ----
// First visit: how long the loading screen lasts (it also waits for every photo/video/song to finish).
export const LOAD_SECONDS_FIRST = 30
// Later visits (everything already saved on the device): much shorter. Set to 30 too if you want it always long.
export const LOAD_SECONDS_REPEAT = 6

// ---- unlock ----
// true  = the envelope can't be opened until the birthday arrives (she can still see the countdown).
// false = always openable.  For testing, add ?preview to the URL to bypass the lock.
export const LOCK_UNTIL_BIRTHDAY = true

// ---- password screen (only appears if you ran `npm run encrypt`) ----
export const LOCK_TITLE = 'this one is just for you'
// A hint only she'd understand. Never write the password itself here.
export const PASSWORD_HINT = 'hint: where we first met'
