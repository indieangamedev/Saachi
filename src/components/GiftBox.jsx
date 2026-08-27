import { useMemo, useState } from 'react'

const SPARKLE_SPOTS = [
  { top: '-6%', left: '-10%', emoji: '✨', delay: '0s' },
  { top: '5%', right: '-14%', emoji: '💫', delay: '0.3s' },
  { bottom: '10%', left: '-16%', emoji: '⭐', delay: '0.6s' },
  { bottom: '-8%', right: '-8%', emoji: '✨', delay: '0.9s' },
  { top: '40%', left: '-20%', emoji: '🌟', delay: '1.1s' },
]

const BURST_EMOJIS = ['🎉', '✨', '🎊', '⭐', '💖', '🎈', '🌟', '💥']

/**
 * The big clickable gift box. Clicking triggers a shake + lid-opening
 * animation, then (after the animation has had time to play) calls
 * onOpened() so the parent can move on to the picture reveal.
 */
export default function GiftBox({ onOpened }) {
  const [stage, setStage] = useState('idle') // idle -> opening -> open

  const burstPieces = useMemo(
    () =>
      BURST_EMOJIS.map((emoji, i) => {
        const angle = (i / BURST_EMOJIS.length) * Math.PI * 2
        const distance = 70 + Math.random() * 40
        return {
          emoji,
          bx: Math.cos(angle) * distance,
          by: Math.sin(angle) * distance,
          delay: `${i * 0.03}s`,
        }
      }),
    []
  )

  function handleClick() {
    if (stage !== 'idle') return
    setStage('opening')
    window.setTimeout(() => {
      setStage('open')
      onOpened?.()
    }, 750)
  }

  return (
    <div className="giftbox-stage">
      <div className="cringe-panel">
        <p className="giftbox-caption bounce-text" style={{ margin: 0 }}>YOUR GIFT AWAITS 👀🎁</p>
      </div>

      <div className="giftbox-wrap">
        <div className="giftbox-glow" />

        {SPARKLE_SPOTS.map((s, i) => (
          <span
            key={i}
            className="giftbox-sparkle"
            style={{
              top: s.top,
              left: s.left,
              right: s.right,
              bottom: s.bottom,
              animationDelay: s.delay,
            }}
          >
            {s.emoji}
          </span>
        ))}

        <button
          type="button"
          className="giftbox-btn"
          onClick={handleClick}
          aria-label="Open Saachi's birthday gift"
          disabled={stage !== 'idle'}
        >
          <div className={`giftbox ${stage === 'opening' ? 'is-opening' : ''} ${stage === 'open' ? 'is-open' : ''}`}>
            <div className="giftbox-burst" aria-hidden="true">
              {burstPieces.map((b, i) => (
                <span
                  key={i}
                  style={{ '--bx': `${b.bx}px`, '--by': `${b.by}px`, animationDelay: b.delay }}
                >
                  {b.emoji}
                </span>
              ))}
            </div>
            <div className="giftbox-bow">🎀</div>
            <div className="giftbox-lid" />
            <div className="giftbox-base" />
          </div>
        </button>
      </div>
    </div>
  )
}
