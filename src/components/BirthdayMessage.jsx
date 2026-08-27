import { useEffect, useMemo, useState } from 'react'

const HEADING = 'HAPPY BIRTHDAY SAACHI 🎉🎂'

function useTypewriter(text, speedMs = 55) {
  const [shown, setShown] = useState('')

  useEffect(() => {
    setShown('')
    let i = 0
    const id = setInterval(() => {
      i += 1
      setShown(text.slice(0, i))
      if (i >= text.length) clearInterval(id)
    }, speedMs)
    return () => clearInterval(id)
  }, [text, speedMs])

  return shown
}

const HEART_EMOJIS = ['❤️', '💖', '💕', '💗', '💛']

function FloatingHearts({ count = 22 }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 6,
        duration: 5 + Math.random() * 5,
        drift: `${(Math.random() - 0.5) * 160}px`,
        emoji: HEART_EMOJIS[i % HEART_EMOJIS.length],
        size: 16 + Math.random() * 18,
      })),
    [count]
  )

  return (
    <div className="hearts-layer" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="floating-heart"
          style={{
            left: `${h.left}%`,
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.duration}s`,
            '--drift': h.drift,
            fontSize: h.size,
          }}
        >
          {h.emoji}
        </span>
      ))}
    </div>
  )
}

/**
 * The grand finale: a cringe-maxed typewriter headline, the dynamically
 * calculated age, and the cheeky sign-off line.
 */
export default function BirthdayMessage({ age }) {
  const typedHeading = useTypewriter(HEADING, 50)
  const doneTyping = typedHeading.length >= HEADING.length

  return (
    <div className="message-screen">
      <FloatingHearts />

      <div className="cringe-panel">
        <h1 className="glow-title message-heading" style={{ minHeight: '1.2em', margin: 0 }}>
          {typedHeading}
          <span className="typing-cursor" style={{ opacity: doneTyping ? 0 : 1 }} />
        </h1>

        {doneTyping && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12, animation: 'emerge 0.6s ease' }}>
            <p className="message-line message-line--age">
              You are <span className="wobble">{age}</span> years old.
            </p>
            <p className="message-line">It is your birthday. 🎂</p>
            <p className="message-line">Thanks for being born into this world. ❤️</p>
            <p className="message-line--sig">(Your best brother is Sukhman btw 😎)</p>
          </div>
        )}
      </div>
    </div>
  )
}
