import { useEffect, useState } from 'react'
import { getCountdownToNextBirthday } from '../utils/istDate'

const UNITS = [
  { key: 'months', label: 'Months' },
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Mins' },
  { key: 'seconds', label: 'Secs' },
  { key: 'milliseconds', label: 'MS' },
]

/**
 * A live, calendar-accurate countdown to the next 28 August, midnight IST.
 * Updates every ~30ms so the milliseconds field feels alive without
 * hammering the CPU.
 */
export default function Countdown() {
  const [parts, setParts] = useState(() => getCountdownToNextBirthday())

  useEffect(() => {
    const id = setInterval(() => {
      setParts(getCountdownToNextBirthday())
    }, 30)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="screen">
      <div className="countdown-card">
        <div className="glow-title" style={{ fontSize: 'clamp(24px, 7vw, 40px)' }}>
          SAACHI'S BIRTHDAY IS NOT TODAY 😔
        </div>
        <p className="countdown-sub">COME BACK ON 28 AUGUST 🎂</p>

        <div className="countdown-grid">
          {UNITS.map((u) => (
            <div className="countdown-unit" key={u.key}>
              <div className="countdown-value">
                {String(parts[u.key]).padStart(u.key === 'milliseconds' ? 3 : 2, '0')}
              </div>
              <div className="countdown-label">{u.label}</div>
            </div>
          ))}
        </div>

        <div className="countdown-emojis wobble">⏳🎈🎁🎈⏳</div>
      </div>
    </div>
  )
}
