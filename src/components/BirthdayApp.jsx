import { useEffect, useMemo, useRef, useState } from 'react'
import BackgroundGallery from './BackgroundGallery'
import Confetti from './Confetti'
import RandomAlertBanner from './RandomAlertBanner'
import Countdown from './Countdown'
import GiftBox from './GiftBox'
import ImageReveal from './ImageReveal'
import BirthdayMessage from './BirthdayMessage'
import { isBirthdayTodayIST, calculateAgeIST } from '../utils/istDate'
import { HAS_IMAGES, getRandomImage, getRandomImageAvoiding, POPPER_SOUND_SRC, HAPPY_SOUND_SRC } from '../utils/images'

/**
 * Tries to autoplay the party-popper sound on load; reports back if the
 * browser blocked it. Also exposes `replay()` so the same sound can be
 * re-triggered later (e.g. when the gift box opens) using a fresh Audio
 * instance, so it doesn't get cut short if the first play is still tailing
 * off.
 *
 * IMPORTANT: audio readiness is intentionally decoupled from visual
 * readiness. Waiting on the `audio.play()` promise before showing any
 * content used to hold the whole celebration screen (banner, gift box, all
 * the moving/animated text) back for a beat while the browser fetched and
 * attempted to play the sound file. Visuals should never wait on audio, so
 * this hook only ever gates the "tap to start" overlay - never the content
 * underneath it.
 */
function useBirthdayAudio(active) {
  const audioRef = useRef(null)
  const [needsStart, setNeedsStart] = useState(false)
  const attemptedRef = useRef(false)

  useEffect(() => {
    if (!active || attemptedRef.current || !POPPER_SOUND_SRC) return
    attemptedRef.current = true

    const audio = new Audio(POPPER_SOUND_SRC)
    audio.volume = 0.85
    audioRef.current = audio

    audio.play().catch(() => setNeedsStart(true))
  }, [active])

  function start() {
    if (audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => {
        /* even if it still fails, don't block the celebration */
      })
    }
    setNeedsStart(false)
  }

  function replay() {
    if (!POPPER_SOUND_SRC) return
    const audio = new Audio(POPPER_SOUND_SRC)
    audio.volume = 0.85
    audio.play().catch(() => {
      /* silently ignore - visuals still work without sound */
    })
  }

  return { needsStart, start, replay }
}

export default function BirthdayApp() {
  // Re-check the IST clock regularly so the app flips from countdown to
  // celebration automatically at midnight IST, with no page refresh needed.
  const [nowTick, setNowTick] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const now = useMemo(() => new Date(nowTick), [nowTick])
  const isBirthday = isBirthdayTodayIST(now)
  const age = calculateAgeIST(now)

  const { needsStart, start, replay } = useBirthdayAudio(isBirthday)

  const [phase, setPhase] = useState('gift') // 'gift' -> 'reveal' -> 'message'
  const [revealImages, setRevealImages] = useState([])
  const [confettiBurst, setConfettiBurst] = useState(0)

  // Keep confetti gently raining throughout the celebration by periodically
  // remounting the confetti layer with a fresh batch.
  useEffect(() => {
    if (!isBirthday) return
    const id = setInterval(() => setConfettiBurst((n) => n + 1), 4500)
    return () => clearInterval(id)
  }, [isBirthday])

  // Once the whole gift -> reveal -> message sequence has finished, loop the
  // "happy happy" track — only on the actual birthday, only in the message
  // phase, and only if the file has been added.
  useEffect(() => {
    if (!isBirthday || phase !== 'message' || !HAPPY_SOUND_SRC) return

    const audio = new Audio(HAPPY_SOUND_SRC)
    audio.loop = true
    audio.volume = 0.8
    audio.play().catch(() => {
      /* silently ignore - the visuals still work without sound */
    })

    return () => {
      audio.pause()
      audio.currentTime = 0
    }
  }, [isBirthday, phase])

  function handleGiftOpened() {
    const first = getRandomImage()
    const showSecond = HAS_IMAGES && Math.random() > 0.4
    const second = showSecond ? getRandomImageAvoiding(first) : null
    setRevealImages(second ? [first, second] : [first])
    setConfettiBurst((n) => n + 1)
    replay()
    setPhase('reveal')
  }

  function handleRevealComplete() {
    setPhase('message')
    setConfettiBurst((n) => n + 1)
  }

  return (
    <div className="app-root">
      <BackgroundGallery />

      {/* Shows immediately on load, even before the audio-start gate below
          is cleared, so the "random messages" never feel delayed. */}
      {isBirthday && phase !== 'message' && <RandomAlertBanner />}

      {isBirthday && <Confetti key={confettiBurst} count={phase === 'message' ? 200 : 120} />}

      {!isBirthday && <Countdown />}

      {/* Content renders immediately - it never waits on the sound effect.
          The "tap to start" overlay sits on top only when the browser has
          actually blocked autoplay, so the click is just for audio. */}
      {isBirthday && (
        <div className="screen">
          {phase === 'gift' && <GiftBox onOpened={handleGiftOpened} />}

          {phase === 'reveal' && (
            <ImageReveal images={revealImages} onComplete={handleRevealComplete} />
          )}

          {phase === 'message' && <BirthdayMessage age={age} />}
        </div>
      )}

      {isBirthday && needsStart && (
        <div className="start-party-overlay">
          <button type="button" className="start-party-button" onClick={start}>
            CLICK TO START THE PARTY 🎉
          </button>
        </div>
      )}
    </div>
  )
}
