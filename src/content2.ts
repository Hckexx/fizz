// ✏️  CONTENT FOR THE EXTRA PAGES. Fill in your own words; the placeholders are just examples.

// Switch any page off by setting it to false. (The voice page also switches itself off if VOICE_FILE is null.)
export const EXTRA_PAGES = {
  together: true, // live "we have been us for…" counter   (after our story)
  openWhen: true, // four "open when…" letters             (after reasons)
  scratch: true, // scratch cards: our next year           (after open when)
  voice: true, // your voice / video message               (after the letter)
}

// ---------------------------------------------------------------
// 1) TOGETHER SINCE: set the day you got together. Local time, format YYYY-MM-DDTHH:MM:SS
export const TOGETHER_SINCE = '2026-06-14T00:00:00'
export const TOGETHER_TITLE = 'since the day we began'
export const TOGETHER_NOTE = 'and I would choose every single one of them again.'

// ---------------------------------------------------------------
// 2) OPEN WHEN… letters. Keep each note to ~60 words. Add or remove entries freely (3–6 looks best).
export const OPEN_WHEN_TITLE = 'open when…'
export const OPEN_WHEN_SUB = 'little letters for the days I am not next to you'
export const OPEN_WHEN: { label: string; note: string }[] = [
  { label: 'you miss me', note: 'Close your eyes for a second. I am right there with you, in every memory we made. Distance is just a number; you are always in my head and in my heart. Text me. I am probably already thinking about you.' },
  { label: 'you are sad', note: 'It is okay to not be okay. You do not have to be strong for me. Let it out, drink some water, and know that this feeling will pass. I am so proud of you, and I am on your side. Always.' },
  { label: 'you cannot sleep', note: 'Put the phone down, take one slow breath, and think about the best day we have had. I hope you drift off smiling. Whatever tomorrow brings, we will face it together. Goodnight, my favourite person.' },
  { label: 'you need a laugh', note: 'Remember that time we could not stop laughing and could not even remember why? Write the memory here. Now go and find me, because I would love to make you laugh in person.' },
]

// ---------------------------------------------------------------
// 3) SCRATCH CARDS: our next year. `hint` is the little silver label, `reveal` is what she uncovers.
export const SCRATCH_TITLE = 'our next year'
export const SCRATCH_SUB = 'scratch with your finger'
export const SCRATCH_CARDS: { hint: string; reveal: string }[] = [
  { hint: 'a trip', reveal: 'A weekend away, just the two of us. You pick the place.' },
  { hint: 'a date', reveal: 'A night out, my treat. Dress up, I will plan everything.' },
  { hint: 'a surprise', reveal: 'Something I have been planning for you. No hints.' },
  { hint: 'a promise', reveal: 'I will be on your side, every single day of this year.' },
]

// ---------------------------------------------------------------
// 4) VOICE / VIDEO MESSAGE. Put the file in public/voice/ and write its name here (mp4 for video, mp3/m4a for audio).
// null = skip this page.
export const VOICE_FILE: string | null = null
export const voiceUrl = (file: string) => `${import.meta.env.BASE_URL}voice/${file}`
export const VOICE_TITLE = 'one more thing'
export const VOICE_SUB = 'press play'
export const VOICE_CAPTION = 'a few words, just for you'
