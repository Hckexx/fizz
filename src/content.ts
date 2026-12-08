// ✏️  YOUR CONTENT LIVES HERE.
// 1) Put photos in  public/photos/   2) Edit the lists below.  That's it.

/** Turns a file name in public/photos into a URL that works locally and on GitHub Pages. */
export const photoUrl = (file: string) => `${import.meta.env.BASE_URL}photos/${file}`

/** Chapter 1: lines shown one at a time, ~3s each. Keep it to 3–5 short lines. */
export const PROLOGUE = [
  'Put your headphones on.',
  'Find somewhere quiet.',
  'This took me a while to make.',
  'And every bit of it is for you.',
]

export const STORY_TITLE = 'our story'
export const STORY_SUBTITLE = 'scroll slowly'

export interface Moment {
  photo: string // file name inside public/photos (also used as the poster if you add a video)
  video?: string // optional: a short clip in public/photos (mp4). Plays muted + looping inside the polaroid.
  date: string // shown handwritten on the polaroid, e.g. "14 feb 2025"
  title: string // short heading
  caption: string // a sentence or two
}

/** Chapter 2: add as many as you like, in order. */
export const MOMENTS: Moment[] = [
  { photo: 'image1.png', date: 'the beginning', title: 'When we met', caption: 'I really can never forget that misunderstanding that you thought i was a NON-MUSLIM.' },
  { photo: 'main.jpg', date: 'the first time', title: 'Our first…', caption: "Our first eye contact which made everything feel better i can never forget that smile on  your face, us staring at eachother never knew I'd fall in love with those eyes 💕" },
  { photo: 'image2.png', date: 'a random day', title: 'An inside joke', caption: 'SOOO, when are we using stocks eh??, IK we both want it' },
  { photo: 'image4.png', date: 'somewhere we went', title: 'A place', caption: 'I can never forget my Birthday coz it was the day when I had you completely hugging you and holding you as i ever wanted and the way you were trying your best trying to defeat mee' },
  { photo: 'image3.png', date: 'Always You', title: 'The way you cared', caption: 'i really love the way you handle me fizzy, trying to remove my insecurities and cheering me up when i am sad tbh no one has ever done this before and you always make me feel spcl' },
  { photo: 'now.jpg', date: 'lately', title: 'Now', caption: 'Bebe i really eant you to be happy forever nothing matters to me more than you bein happy, the way you smile, your eyes and your lovely little nose(I am in love with your nose bebe give it to me plshh) ' },
]

export const STORY_OUTRO = 'and this is only the beginning…'

// ---------------------------------------------------------------
// Chapter 3: reasons I love you. One short line each (max ~80 characters so it fits the card).
export const REASONS_TITLE = 'reasons i love you'
export const REASONS_SUB = 'tap each one'
export const REASONS = [
  'The way you laugh at your own jokes before you finish them.',
  'You make ordinary days feel like something.',
  'Your kindness, even when nobody is watching.',
  'How safe I feel when you are next to me.',
  'Your smile. Obviously.',
  'You believe in me on the days I forget to.',
  'The little things you remember about me.',
  'Your voice at the end of a long day.',
  'You are exactly who you are, and that is my favourite thing.',
  'Because with you, home is a person.',
]
export const REASONS_FINAL = 'and a thousand more I haven\u2019t found the words for yet.'

// ---------------------------------------------------------------
// Music: put the song in public/music/ and write its file name here (mp3 / m4a). null = no music.
export const MUSIC_FILE: string | null = 'those-eyes.mp3'
export const musicUrl = (file: string) => `${import.meta.env.BASE_URL}music/${file}`

// ---------------------------------------------------------------
// Loading screen: messages shown one after another while everything gets ready.
export const LOADING_LINES = [
  'gathering our memories…',
  'wrapping the letter…',
  'tying the ribbon…',
  'warming up the music…',
  'almost there, Fizz…',
]

// ---------------------------------------------------------------
// Chapter 4: the full letter. It writes itself, one letter at a time, so don't make it endless:
// ~150–250 words is about 1.5–2 minutes. Blank lines between paragraphs = separate array items.
// ✏️  REPLACE THIS WITH YOUR OWN WORDS (this is just a placeholder).
export const LETTER_FULL = {
  greeting: 'Jaanu,',
  paragraphs: [
    'I have started this letter a hundred times in my head, and every time the words felt too small.',
    'So I will just say it plainly. You make my life softer, funnier and so much more mine.',
    'Thank you for every ordinary day you turned into something I will remember.',
    'On your birthday I do not want to give you something you can hold. I want to give you something you can come back to, on the days you forget how loved you are.',
    'You are loved. Exactly like this. Exactly as you are.',
  ],
  signoff: 'always yours,',
  name: 'Mimooo',
}
export const LETTER_NEXT = 'one last thing'

// ---------------------------------------------------------------
// Chapter 5: make a wish
export const CANDLES = 5 // how many candles on the cake (e.g. her age, up to ~9 looks best)
export const WISH_INTRO = 'close your eyes… make a wish.'
export const WISH_BLOW = 'now blow out the candles'
export const WISH_DONE = 'your wish is safe with me.'

// ---------------------------------------------------------------
// Chapter 6: finale
export const FINALE_TITLE = 'Happy Birthday'
export const FINALE_LINES = ['Here is to you.', 'Here is to us.', 'I love you, always.']
/** Hidden bonus: appears when she taps "one more thing…" at the very end. */
export const FINALE_SECRET_BUTTON = 'one more thing…'
export const FINALE_SECRET = {
  title: 'psst.',
  text: 'Look under your bed… just kidding. I am always in your heart just feel my presence in there ♡',
}
