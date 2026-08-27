import { useMemo } from 'react'

const COLORS = ['#ff2fb0', '#ffd93d', '#6ec6ff', '#7cffb2', '#ff8c42', '#b388ff']

/**
 * A big, silly confetti burst. `count` controls density, `duration` controls
 * how long pieces take to fall. Purely decorative + pointer-events: none, so
 * it never blocks interaction with the rest of the page.
 */
export default function Confetti({ count = 140 }) {
  const pieces = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const left = Math.random() * 100
      const delay = Math.random() * 1.2
      const duration = 2.6 + Math.random() * 2.4
      const color = COLORS[i % COLORS.length]
      const rotate = Math.random() * 360
      const isRound = Math.random() > 0.5
      return { id: i, left, delay, duration, color, rotate, isRound }
    })
  }, [count])

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotate}deg)`,
            borderRadius: p.isRound ? '50%' : '2px',
          }}
        />
      ))}
    </div>
  )
}
