import { useEffect, useState } from 'react'
import { event } from '../../content/event.js'

function getTimeLeft() {
  const target = new Date(event.countdownTarget).getTime()
  const now = Date.now()
  const diff = Math.max(0, target - now)

  const totalMinutes = Math.floor(diff / (1000 * 60))
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60

  return { days, hours, minutes, isOver: diff === 0 }
}

const units = [
  { key: 'days', label: 'Jours' },
  { key: 'hours', label: 'Heures' },
  { key: 'minutes', label: 'Minutes' },
]

// Compte à rebours jusqu'à la cérémonie (mariage civil et religieux).
// Mis à jour chaque minute, suffisant pour un affichage en jours/heures/minutes.
export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft())

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(getTimeLeft())
    }, 60_000)
    return () => window.clearInterval(id)
  }, [])

  if (timeLeft.isOver) {
    return <p className="font-serif text-2xl text-palm">Le grand jour est arrivé.</p>
  }

  return (
    <div className="flex items-start gap-6 sm:gap-8" aria-label="Compte à rebours">
      {units.map((unit) => (
        <div key={unit.key} className="min-w-14 text-center">
          <p className="font-serif text-4xl leading-none text-palm sm:text-5xl">
            {String(timeLeft[unit.key]).padStart(2, '0')}
          </p>
          <p className="mt-2 text-[11px] tracking-[0.2em] text-stone uppercase">{unit.label}</p>
        </div>
      ))}
    </div>
  )
}
