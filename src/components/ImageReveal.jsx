import { useEffect, useState } from 'react'

const DECOR = [
  { emoji: '⭐', top: '-10%', left: '-8%' },
  { emoji: '✨', top: '-8%', right: '-10%' },
  { emoji: '🎉', bottom: '-10%', left: '-6%' },
  { emoji: '💖', bottom: '-8%', right: '-8%' },
]

const HOLD_MS = 3200
const LEAVE_MS = 650

/**
 * Shows one or more images in sequence, each with an over-the-top glowing
 * frame + floating animation, then fades it out before either moving to the
 * next image or calling onComplete.
 */
export default function ImageReveal({ images, captions, onComplete }) {
  const [index, setIndex] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    setLeaving(false)
    const holdTimer = window.setTimeout(() => setLeaving(true), HOLD_MS)
    return () => window.clearTimeout(holdTimer)
  }, [index])

  useEffect(() => {
    if (!leaving) return
    const leaveTimer = window.setTimeout(() => {
      if (index < images.length - 1) {
        setIndex((i) => i + 1)
      } else {
        onComplete?.()
      }
    }, LEAVE_MS)
    return () => window.clearTimeout(leaveTimer)
  }, [leaving, index, images.length, onComplete])

  const src = images[index]
  const caption = captions?.[index] ?? '✨ THE BIRTHDAY GIRL ✨'

  return (
    <div className="reveal-stage">
      <div className={`reveal-photo-wrap ${leaving ? 'is-leaving' : ''}`}>
        {DECOR.map((d, i) => (
          <span
            key={i}
            className="reveal-decor"
            style={{ top: d.top, left: d.left, right: d.right, bottom: d.bottom, animationDelay: `${i * 0.4}s` }}
          >
            {d.emoji}
          </span>
        ))}
        <div className="reveal-photo-frame">
          {src ? (
            <img className="reveal-photo" src={src} alt="Saachi looking fabulous" />
          ) : (
            <div className="reveal-photo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, padding: 12, textAlign: 'center' }}>
              (Add photos to src/assets/saachi/ to see Saachi here!)
            </div>
          )}
        </div>
      </div>
      <div className="cringe-panel">
        <p className="reveal-caption bounce-text" style={{ margin: 0 }}>{caption}</p>
      </div>
    </div>
  )
}
