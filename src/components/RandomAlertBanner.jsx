import { useEffect, useState } from 'react'

const MESSAGES = [
  "🚨 BREAKING NEWS 🚨 IT'S SAACHI DAY!!!",
  '🎉 THE WORLD HAS SURVIVED ANOTHER YEAR WITH HER 🎉',
  '🚨 BIRTHDAY MODE ACTIVATED 🚨',
  'THIS IS NOT A DRILL 📢 PLEASE REMAIN CALM 📢',
]

const ROTATE_MS = 4200

/**
 * A rotating set of ridiculous "emergency alert" style messages. Renders
 * immediately on mount (first message shown with no delay) and stays fixed
 * to the top of the viewport so it's visible even before any user
 * interaction (e.g. before the "click to start the party" gate is cleared).
 */
export default function RandomAlertBanner() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((current) => {
        if (MESSAGES.length <= 1) return current
        let next = Math.floor(Math.random() * MESSAGES.length)
        if (next === current) next = (next + 1) % MESSAGES.length
        return next
      })
    }, ROTATE_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="alert-banner" role="status">
      <span key={index} className="alert-banner__text">
        {MESSAGES[index]}
      </span>
    </div>
  )
}
