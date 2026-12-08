import { useState } from 'react'
import Backdrop from './components/Backdrop'
import Gate from './components/Gate'
import MuteButton from './components/MuteButton'
import { EXTRA_PAGES, VOICE_FILE } from './content2'
import Finale from './scenes/Finale'
import Letter from './scenes/Letter'
import Lock from './scenes/Lock'
import Loader from './scenes/Loader'
import OpenWhen from './scenes/OpenWhen'
import Prologue from './scenes/Prologue'
import Reasons from './scenes/Reasons'
import Scratch from './scenes/Scratch'
import Story from './scenes/Story'
import Together from './scenes/Together'
import Voice from './scenes/Voice'
import Wish from './scenes/Wish'

type Scene =
  | 'lock'
  | 'loader'
  | 'gate'
  | 'prologue'
  | 'story'
  | 'together'
  | 'reasons'
  | 'openwhen'
  | 'scratch'
  | 'letter'
  | 'voice'
  | 'wish'
  | 'finale'

/** The journey, in order. Extra pages are switched on/off in src/content2.ts */
const ORDER: Scene[] = [
  'lock',
  'loader',
  'gate',
  'prologue',
  'story',
  'together',
  'reasons',
  'openwhen',
  'scratch',
  'letter',
  'voice',
  'wish',
  'finale',
]

const isOn = (s: Scene) => {
  switch (s) {
    case 'together':
      return EXTRA_PAGES.together
    case 'openwhen':
      return EXTRA_PAGES.openWhen
    case 'scratch':
      return EXTRA_PAGES.scratch
    case 'voice':
      return EXTRA_PAGES.voice && VOICE_FILE !== null
    default:
      return true
  }
}

/** The scene that comes after `from`, skipping any that are switched off. */
const after = (from: Scene): Scene => {
  for (let i = ORDER.indexOf(from) + 1; i < ORDER.length; i++) if (isOn(ORDER[i])) return ORDER[i]
  return from
}

/** Dev shortcut: ?scene=letter jumps straight to a scene (after the password + loading screens, so media is ready). */
function requestedScene(): Scene | null {
  const wanted = new URLSearchParams(location.search).get('scene') as Scene | null
  return wanted && ORDER.includes(wanted) && wanted !== 'lock' && wanted !== 'loader' ? wanted : null
}

export default function App() {
  const [scene, setScene] = useState<Scene>('lock')
  const [jump] = useState(requestedScene)
  const next = () => setScene(scene === 'loader' && jump ? jump : after(scene))

  return (
    <div className="relative min-h-[100dvh] bg-[#0b0709]">
      <Backdrop />
      {scene !== 'lock' && scene !== 'loader' && <MuteButton />}
      {scene === 'lock' && <Lock onDone={next} />}
      {scene === 'loader' && <Loader onDone={next} />}
      {scene === 'gate' && <Gate onBegin={next} />}
      {scene === 'prologue' && <Prologue onNext={next} />}
      {scene === 'story' && <Story onNext={next} onBack={() => setScene('gate')} />}
      {scene === 'together' && <Together onNext={next} />}
      {scene === 'reasons' && <Reasons onNext={next} />}
      {scene === 'openwhen' && <OpenWhen onNext={next} />}
      {scene === 'scratch' && <Scratch onNext={next} />}
      {scene === 'letter' && <Letter onNext={next} />}
      {scene === 'voice' && <Voice onNext={next} />}
      {scene === 'wish' && <Wish onNext={next} />}
      {scene === 'finale' && <Finale onRestart={() => setScene('gate')} />}
    </div>
  )
}
