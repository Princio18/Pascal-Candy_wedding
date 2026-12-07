// Génère un fichier .ics (iCalendar) pour ajouter un événement au calendrier.
// Tout se fait côté navigateur : on crée un Blob puis on déclenche le téléchargement.

function pad(n) {
  return String(n).padStart(2, '0')
}

// Format "YYYYMMDDTHHMMSS" (heure locale, sans Z) pour la propriété DTSTART/DTEND.
function toIcsLocal(dateStr, timeStr) {
  const [y, m, d] = dateStr.split('-')
  const [hh, mm] = timeStr.split(':')
  return `${y}${m}${d}T${pad(hh)}${pad(mm)}00`
}

// Ajoute un nombre d'heures à une heure "HH:MM" (retourne "HH:MM").
function addHours(timeStr, hours) {
  const [hh, mm] = timeStr.split(':').map(Number)
  const total = (hh + hours) * 60 + mm
  const endH = Math.floor((total % (24 * 60)) / 60)
  const endM = total % 60
  return `${pad(endH)}:${pad(endM)}`
}

function escapeIcs(text = '') {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
}

export function downloadIcs({ title, date, time, durationHours = 3, location, description }) {
  const dtStart = toIcsLocal(date, time)
  const dtEnd = toIcsLocal(date, addHours(time, durationHours))
  const uid = `${date}-${time}-${Math.random().toString(36).slice(2)}@pascal-candy`

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pascal & Candy//Wedding//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcs(title)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
